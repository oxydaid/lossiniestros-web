import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAdmin } from './_lib/auth.js';
import { isValidDate, parseId } from './_lib/validate.js';
import { applyReadCacheHeaders } from './_lib/cache.js';
import { createGalleryItem, deleteGalleryItem, listGallery, updateGalleryItem } from './_lib/db.js';
import { handleStories } from './_lib/stories.js';
import { deleteUnusedImage } from './_lib/storage.js';
import type { GalleryPayload } from '../src/types/content.js';

function parsePayload(body: unknown): GalleryPayload | string {
  const b = (body ?? {}) as Record<string, unknown>;
  const title = String(b.title ?? '').trim();
  const image_url = String(b.image_url ?? '').trim();
  const category = String(b.category ?? '').trim();
  const taken_at = String(b.taken_at ?? '').trim();
  if (!title) return 'Judul foto wajib diisi.';
  if (!/^(https?:\/\/|\/|data:image\/)/.test(image_url)) return 'Gambar wajib diisi (upload atau URL http/https).';
  if (taken_at && !isValidDate(taken_at)) return 'Format tanggal tidak valid.';
  return { title, image_url, category, taken_at };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    if (req.query?.type === 'ssrp') return await handleStories(req, res);

    if (req.method === 'GET') {
      const q = req.query ?? {};
      const result = await listGallery({
        category: q.category ? String(q.category) : undefined,
        page: Number(q.page) || 1,
        limit: Number(q.limit) || 24,
      });
      applyReadCacheHeaders(res, String(q.fresh ?? '') === '1');
      return res.status(200).json(result);
    }

    if (!['POST', 'PUT', 'DELETE'].includes(req.method ?? '')) {
      res.setHeader('Allow', 'GET, POST, PUT, DELETE');
      return res.status(405).json({ error: 'Method not allowed' });
    }
    if (!(await requireAdmin(req, res))) return;
    res.setHeader('Cache-Control', 'no-store');

    if (req.method === 'POST') {
      const payload = parsePayload(req.body);
      if (typeof payload === 'string') return res.status(400).json({ error: payload });
      return res.status(201).json(await createGalleryItem(payload));
    }

    const id = parseId(req.query?.id);
    if (!id) return res.status(400).json({ error: 'ID foto tidak valid.' });

    if (req.method === 'PUT') {
      const payload = parsePayload(req.body);
      if (typeof payload === 'string') return res.status(400).json({ error: payload });
      const result = await updateGalleryItem(id, payload);
      if (!result) return res.status(404).json({ error: 'Foto tidak ditemukan.' });
      if (result.previousUrl !== payload.image_url) await deleteUnusedImage(result.previousUrl);
      return res.status(200).json(result.item);
    }

    const removed = await deleteGalleryItem(id);
    if (!removed) return res.status(404).json({ error: 'Foto tidak ditemukan.' });
    await deleteUnusedImage(removed.image_url);
    return res.status(200).json({ deleted: true, id });
  } catch (err) {
    console.error('[gallery]', err);
    return res.status(500).json({ error: 'Gagal memproses galeri.' });
  }
}
