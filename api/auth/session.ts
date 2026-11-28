import type { VercelRequest, VercelResponse } from '@vercel/node';
import { verifyAdminSession } from '../_lib/auth.js';
import { getDatabaseMode } from '../_lib/db.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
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
