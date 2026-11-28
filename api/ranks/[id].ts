import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAdmin } from '../_lib/auth.js';
import { deleteRank, updateRank } from '../_lib/db.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const id = Number(req.query?.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'ID jabatan tidak valid.' });
  }

  if (req.method === 'PUT') {
    if (!(await requireAdmin(req, res))) return;
    const b = (req.body ?? {}) as Record<string, unknown>;
    const name = String(b.name ?? '').trim();
    const description = String(b.description ?? '').trim();
    const hierarchy_level = Number.isFinite(Number(b.hierarchy_level)) ? Number(b.hierarchy_level) : 100;
    if (!name) return res.status(400).json({ error: 'Nama jabatan wajib diisi.' });

    try {
      const updated = await updateRank(id, { name, hierarchy_level, description });
      if (!updated) return res.status(404).json({ error: 'Jabatan tidak ditemukan.' });
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json(updated);
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal memperbarui jabatan.' });
    }
  }

  if (req.method === 'DELETE') {
    if (!(await requireAdmin(req, res))) return;
    const ok = await deleteRank(id);
    if (!ok) return res.status(404).json({ error: 'Jabatan tidak ditemukan.' });
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ deleted: true, id });
  }

  res.setHeader('Allow', 'PUT, DELETE');
  return res.status(405).json({ error: 'Method not allowed' });
}
