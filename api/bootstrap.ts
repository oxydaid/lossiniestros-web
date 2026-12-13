import type { VercelRequest, VercelResponse } from '@vercel/node';
import { applyReadCacheHeaders } from './_lib/cache.js';
import { getSiteContent, listMembers, sanitizePublicSiteContent } from './_lib/db.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const isFresh = String(req.query?.fresh ?? '') === '1';
    const [content, hcRes] = await Promise.all([
      getSiteContent(),
      listMembers({ highCommand: true, includeDivisions: false, limit: 4, page: 1 }),
    ]);
    applyReadCacheHeaders(res, isFresh);
    return res.status(200).json({
      content: sanitizePublicSiteContent(content),
      highCommand: hcRes.items,
    });
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to load bootstrap data',
    });
  }
}
