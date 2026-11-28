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
      const expected = getExpectedAdminPassword();
      if (!verifyPasswordMatch(password, expected)) {
        return res.status(401).json({ error: 'Password admin salah.' });
      }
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
