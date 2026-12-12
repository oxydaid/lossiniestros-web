import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  clearSessionCookie,
  getExpectedAdminPassword,
  setSessionCookie,
  signAdminToken,
  verifyAdminSession,
  verifyPasswordMatch,
} from '../_lib/auth.js';
import { getDatabaseMode } from '../_lib/db.js';

// shortcut: per-instance memory, resets on cold start; use Vercel Firewall or a shared store for a hard limit.
// Behind a reverse proxy in Docker all clients share one address, so the limit is global there.
const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000;
const failures = new Map<string, { count: number; until: number }>();

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const action = String(req.query?.action ?? '');

  if (action === 'login') {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).json({ error: 'Method not allowed' });
    }
    try {
      const body = (req.body ?? {}) as { password?: string };
      const password = typeof body.password === 'string' ? body.password : '';
      if (!password) {
        return res.status(400).json({ error: 'Password wajib diisi.' });
      }
      // x-real-ip is set by Vercel; elsewhere clients can forge it, so use the socket.
      const ip = String(
        (process.env.VERCEL && req.headers['x-real-ip']) || req.socket?.remoteAddress || 'unknown'
      );
      const now = Date.now();
      const record = failures.get(ip);
      const active = record && record.until > now ? record : undefined;
      if (active && active.count >= MAX_FAILURES) {
        res.setHeader('Retry-After', Math.ceil((active.until - now) / 1000));
        return res.status(429).json({ error: 'Terlalu banyak percobaan. Coba lagi dalam 15 menit.' });
      }
      const expected = getExpectedAdminPassword();
      if (!verifyPasswordMatch(password, expected)) {
        failures.set(ip, { count: (active?.count ?? 0) + 1, until: active?.until ?? now + WINDOW_MS });
        return res.status(401).json({ error: 'Password admin salah.' });
      }
      failures.delete(ip);
      const token = await signAdminToken();
      setSessionCookie(res, token);
      return res.status(200).json({ authenticated: true });
    } catch (err) {
      return res.status(500).json({
        error: err instanceof Error ? err.message : 'Login error',
      });
    }
  }

  if (action === 'logout') {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).json({ error: 'Method not allowed' });
    }
    clearSessionCookie(res);
    return res.status(200).json({ authenticated: false });
  }

  if (action === 'session') {
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET');
      return res.status(405).json({ error: 'Method not allowed' });
    }
    res.setHeader('Cache-Control', 'no-store');
    const authenticated = await verifyAdminSession(req);
    const blobMode = process.env.BLOB_READ_WRITE_TOKEN
      ? 'vercel-blob'
      : process.env.UPLOAD_DIR
        ? 'docker-volume'
        : 'local-inline';
    return res.status(200).json({
      authenticated,
      storageMode: {
        database: getDatabaseMode(),
        blob: blobMode,
      },
    });
  }

  return res.status(404).json({ error: 'Auth endpoint not found' });
}
