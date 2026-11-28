import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAdmin } from '../_lib/auth.js';
import { deleteDivision, updateDivision } from '../_lib/db.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const id = Number(req.query?.id);
  if (!Number.isInteger(id) || id <= 0) {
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

  res.setHeader('Allow', 'PUT, DELETE');
  return res.status(405).json({ error: 'Method not allowed' });
}
