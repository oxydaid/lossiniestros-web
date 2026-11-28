import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAdmin } from '../_lib/auth.js';
import { applyReadCacheHeaders } from '../_lib/cache.js';
import { createMember, listMembers } from '../_lib/db.js';
import type { MemberPayload, MemberStatus } from '../../src/types/content.js';

const VALID_STATUSES: MemberStatus[] = ['Active', 'Inactive', 'Retired'];

function parseMemberPayload(body: unknown): { ok: true; data: MemberPayload } | { ok: false; error: string } {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Payload member tidak valid.' };
  }
  const b = body as Record<string, unknown>;
  const ic_name = String(b.ic_name ?? '').trim();
  const avatar_url = String(b.avatar_url ?? '').trim();
  const division = String(b.division ?? '').trim();
  const rank = String(b.rank ?? '').trim();
  const bio = String(b.bio ?? '');
  const is_high_command = Boolean(b.is_high_command);
  const display_order = Number.isFinite(Number(b.display_order)) ? Number(b.display_order) : 100;
  const rawStatus = String(b.status ?? 'Active') as MemberStatus;
  const status: MemberStatus = VALID_STATUSES.includes(rawStatus) ? rawStatus : 'Active';

  if (!ic_name) return { ok: false, error: 'Nama IC wajib diisi.' };
  if (!division) return { ok: false, error: 'Divisi wajib diisi.' };
  if (!rank) return { ok: false, error: 'Jabatan wajib diisi.' };

  return {
    ok: true,
    data: {
      ic_name,
      avatar_url:
        avatar_url ||
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=85&w=700&auto=format&fit=crop',
      division,
      rank,
      bio,
      is_high_command,
      display_order,
      status,
    },
  };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    try {
      const q = req.query ?? {};
      const highCommandParam = q.highCommand !== undefined ? String(q.highCommand) : undefined;
      const includeDivisionsParam =
        q.includeDivisions !== undefined ? String(q.includeDivisions) : undefined;
      const searchStr = q.search ? String(q.search).trim() : '';
      const isFresh = String(q.fresh ?? '') === '1';

      const result = await listMembers({
        search: searchStr || undefined,
        division: q.division ? String(q.division) : undefined,
        status: q.status ? String(q.status) : undefined,
        highCommand:
          highCommandParam === 'true' ? true : highCommandParam === 'false' ? false : undefined,
        includeDivisions: includeDivisionsParam === 'false' ? false : undefined,
        page: q.page ? Number(q.page) : 1,
        limit: q.limit ? Number(q.limit) : 12,
      });
      // Cache non-search public requests on Edge CDN; always bypass for admin (fresh=1) or free-text search
      applyReadCacheHeaders(res, isFresh || Boolean(searchStr));
      return res.status(200).json(result);
    } catch (err) {
      return res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to list members',
      });
    }
  }

  if (req.method === 'POST') {
    if (!(await requireAdmin(req, res))) return;
    const parsed = parseMemberPayload(req.body);
    if (!parsed.ok) {
      return res.status(400).json({ error: parsed.error });
    }
    try {
      const created = await createMember(parsed.data);
      res.setHeader('Cache-Control', 'no-store');
      return res.status(201).json(created);
    } catch (err) {
      return res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to create member',
      });
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method not allowed' });
}
