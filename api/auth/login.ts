import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  getExpectedAdminPassword,
  setSessionCookie,
  signAdminToken,
  verifyPasswordMatch,
} from '../_lib/auth.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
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
