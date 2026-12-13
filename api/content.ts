import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAdmin, verifyAdminSession } from './_lib/auth.js';
import { applyReadCacheHeaders } from './_lib/cache.js';
import {
  exportDatabaseBackup,
  getSiteContent,
  restoreDatabaseBackup,
  sanitizePublicSiteContent,
  updateSiteContent,
} from './_lib/db.js';
import { collectSiteImageUrls, deleteUnusedImage } from './_lib/storage.js';
import type { SiteContent } from '../src/types/content.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const action = String(req.query?.action ?? '').trim();

  if (req.method === 'GET') {
    if (action === 'backup') {
      if (!(await requireAdmin(req, res))) return;
      try {
        const backup = await exportDatabaseBackup();
        const stamp = new Date().toISOString().slice(0, 10);
        res.setHeader('Cache-Control', 'no-store');
        res.setHeader('Content-Disposition', `attachment; filename="faction-backup-${stamp}.json"`);
        return res.status(200).json(backup);
      } catch (err) {
        return res.status(500).json({
          error: err instanceof Error ? err.message : 'Gagal membuat backup database.',
        });
      }
    }

    try {
      const isFresh = String(req.query?.fresh ?? '') === '1';
      const isAdmin = isFresh ? await verifyAdminSession(req) : false;
      const content = await getSiteContent();
      applyReadCacheHeaders(res, isFresh);
      return res.status(200).json(isAdmin ? content : sanitizePublicSiteContent(content));
    } catch (err) {
      return res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to fetch site content',
      });
    }
  }

  if (req.method === 'POST' && action === 'restore') {
    if (!(await requireAdmin(req, res))) return;
    try {
      const body = (req.body ?? {}) as { backup?: unknown; mode?: unknown };
      const mode = body.mode === 'content-only' ? 'content-only' : 'full';
      const payload = body.backup !== undefined ? body.backup : body;
      const result = await restoreDatabaseBackup(payload, mode);
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({ restored: true, ...result });
    } catch (err) {
      return res.status(400).json({
        error: err instanceof Error ? err.message : 'Gagal me-restore backup database.',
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
        await deleteUnusedImage(...orphaned);
      }

      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json(updated);
    } catch (err) {
      return res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to update site content',
      });
    }
  }

  res.setHeader('Allow', 'GET, PUT, POST');
  return res.status(405).json({ error: 'Method not allowed' });
}
