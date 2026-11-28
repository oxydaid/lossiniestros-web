import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAdmin } from './_lib/auth.js';
import { applyReadCacheHeaders } from './_lib/cache.js';
import { getSiteContent, updateSiteContent } from './_lib/db.js';
import { collectSiteImageUrls, deleteManagedImage } from './_lib/storage.js';
import type { SiteContent } from '../src/types/content.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    try {
      const isFresh = String(req.query?.fresh ?? '') === '1';
      const content = await getSiteContent();
      applyReadCacheHeaders(res, isFresh);
      return res.status(200).json(content);
    } catch (err) {
      return res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to fetch site content',
      });
    }
  }

  if (req.method === 'PUT') {
    if (!(await requireAdmin(req, res))) return;
    try {
      const body = req.body as Partial<SiteContent>;
      if (!body || typeof body !== 'object') {
        return res.status(400).json({ error: 'Invalid content payload' });
      }

      const { previous, updated } = await updateSiteContent(body);
      const prevUrls = collectSiteImageUrls(previous);
      const nextUrls = collectSiteImageUrls(updated);

      const orphaned = Array.from(prevUrls).filter((u) => !nextUrls.has(u));
      if (orphaned.length > 0) {
        await Promise.all(orphaned.map((u) => deleteManagedImage(u)));
      }

      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json(updated);
    } catch (err) {
      return res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to update site content',
      });
    }
  }

  res.setHeader('Allow', 'GET, PUT');
  return res.status(405).json({ error: 'Method not allowed' });
}
