import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getDatabaseMode } from './_lib/db.js';

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({
    status: 'ok',
    database: getDatabaseMode(),
    timestamp: new Date().toISOString(),
  });
}
