import type { VercelRequest, VercelResponse } from '@vercel/node';
import { verifyAdminSession } from '../_lib/auth';
import { isDatabaseConfigured } from '../_lib/db';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  res.setHeader('Cache-Control', 'no-store');
  const authenticated = await verifyAdminSession(req);
  return res.status(200).json({
    authenticated,
    storageMode: {
      database: isDatabaseConfigured() ? 'neon' : 'local-json',
      blob: process.env.BLOB_READ_WRITE_TOKEN ? 'vercel-blob' : 'local-inline',
    },
  });
}
