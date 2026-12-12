import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAdmin } from './_lib/auth.js';
import { parseId } from './_lib/validate.js';
import { applyReadCacheHeaders } from './_lib/cache.js';
import { createDivision, deleteDivision, listDivisions, updateDivision } from './_lib/db.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    try {
      const isFresh = String(req.query?.fresh ?? '') === '1';
      const items = await listDivisions();
      applyReadCacheHeaders(res, isFresh);
      return res.status(200).json({ items });
    } catch (err) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to list divisions' });
    }
  }

  if (req.method === 'POST') {
    if (!(await requireAdmin(req, res))) return;
    const b = (req.body ?? {}) as Record<string, unknown>;
    const name = String(b.name ?? '').trim();
    const description = String(b.description ?? '').trim();
    const display_order = Number.isFinite(Number(b.display_order)) ? Number(b.display_order) : 100;
    if (!name) return res.status(400).json({ error: 'Nama divisi wajib diisi.' });
    try {
      const created = await createDivision({ name, description, display_order });
      res.setHeader('Cache-Control', 'no-store');
      return res.status(201).json(created);
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal menambah divisi.' });
    }
  }

  const id = parseId(req.query?.id);
  if (!id) {
    return res.status(400).json({ error: 'ID divisi tidak valid.' });
  }

  if (req.method === 'PUT') {
    if (!(await requireAdmin(req, res))) return;
    const b = (req.body ?? {}) as Record<string, unknown>;
    const name = String(b.name ?? '').trim();
    const description = String(b.description ?? '').trim();
    const display_order = Number.isFinite(Number(b.display_order)) ? Number(b.display_order) : 100;
    if (!name) return res.status(400).json({ error: 'Nama divisi wajib diisi.' });

    try {
      const updated = await updateDivision(id, { name, description, display_order });
      if (!updated) return res.status(404).json({ error: 'Divisi tidak ditemukan.' });
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json(updated);
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal memperbarui divisi.' });
    }
  }

  if (req.method === 'DELETE') {
    if (!(await requireAdmin(req, res))) return;
    const ok = await deleteDivision(id);
    if (!ok) return res.status(404).json({ error: 'Divisi tidak ditemukan.' });
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ deleted: true, id });
  }

  res.setHeader('Allow', 'GET, POST, PUT, DELETE');
  return res.status(405).json({ error: 'Method not allowed' });
}
