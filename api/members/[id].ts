import type { VercelRequest, VercelResponse } from '@vercel/node';
import { del } from '@vercel/blob';
import fs from 'node:fs/promises';
import path from 'node:path';
import { requireAdmin } from '../_lib/auth.js';
import { deleteMember, getMemberById, updateMember } from '../_lib/db.js';
import type { MemberPayload, MemberStatus } from '../../src/types/content.js';

const VALID_STATUSES: MemberStatus[] = ['Active', 'Inactive', 'Retired'];

function isVercelBlobUrl(url: string): boolean {
  return url.includes('.public.blob.vercel-storage.com') || url.includes('.blob.vercel-storage.com');
}

async function safeDeleteStoredImage(url: string) {
  if (process.env.BLOB_READ_WRITE_TOKEN && isVercelBlobUrl(url)) {
    try {
      await del(url);
    } catch (err) {
      console.warn('[blob-delete-warning]', err);
    }
    return;
  }

  if (process.env.UPLOAD_DIR && url.startsWith('/uploads/')) {
    const filename = path.basename(url);
    if (!filename) return;
    try {
      await fs.unlink(path.join(path.resolve(process.env.UPLOAD_DIR), filename));
    } catch {
      // Ignore if file already missing
    }
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const id = Number(req.query?.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'ID member tidak valid.' });
  }

  if (req.method === 'GET') {
    const member = await getMemberById(id);
    if (!member) return res.status(404).json({ error: 'Member tidak ditemukan.' });
    return res.status(200).json(member);
  }

  if (req.method === 'PUT') {
    if (!(await requireAdmin(req, res))) return;
    const existing = await getMemberById(id);
    if (!existing) return res.status(404).json({ error: 'Member tidak ditemukan.' });

    const b = (req.body ?? {}) as Record<string, unknown>;
    const ic_name = String(b.ic_name ?? '').trim();
    const avatar_url = String(b.avatar_url ?? '').trim() || existing.avatar_url;
    const division = String(b.division ?? '').trim();
    const rank = String(b.rank ?? '').trim();
    const bio = String(b.bio ?? '');
    const is_high_command = Boolean(b.is_high_command);
    const display_order = Number.isFinite(Number(b.display_order)) ? Number(b.display_order) : 100;
    const rawStatus = String(b.status ?? 'Active') as MemberStatus;
    const status: MemberStatus = VALID_STATUSES.includes(rawStatus) ? rawStatus : 'Active';

    if (!ic_name || !division || !rank) {
      return res.status(400).json({ error: 'Nama IC, Divisi, dan Jabatan wajib diisi.' });
    }

    const payload: MemberPayload = {
      ic_name,
      avatar_url,
      division,
      rank,
      bio,
      is_high_command,
      display_order,
      status,
    };

    const updated = await updateMember(id, payload);
    if (existing.avatar_url !== avatar_url) {
      await safeDeleteStoredImage(existing.avatar_url);
    }
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json(updated);
  }

  if (req.method === 'DELETE') {
    if (!(await requireAdmin(req, res))) return;
    const removed = await deleteMember(id);
    if (!removed) return res.status(404).json({ error: 'Member tidak ditemukan.' });
    await safeDeleteStoredImage(removed.avatar_url);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ deleted: true, id });
  }

  res.setHeader('Allow', 'GET, PUT, DELETE');
  return res.status(405).json({ error: 'Method not allowed' });
}
