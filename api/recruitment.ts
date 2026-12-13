import type { VercelRequest, VercelResponse } from '@vercel/node';
import { clientIp, requireAdmin } from './_lib/auth.js';
import { parseId } from './_lib/validate.js';
import {
  createApplication,
  deleteApplication,
  getSiteContent,
  listApplications,
  updateApplication,
} from './_lib/db.js';
import type { RecruitmentApplication, RecruitmentPayload, RecruitmentStatus } from '../src/types/content.js';

const VALID_STATUSES = new Set<RecruitmentStatus>(['pending', 'interview', 'accepted', 'rejected']);

// shortcut: per-instance memory, resets on cold start; add a Vercel Firewall rule for a hard limit.
// Behind a reverse proxy in Docker all clients share one address, so the limit is global there.
const MAX_SUBMISSIONS = 3;
const WINDOW_MS = 60 * 60 * 1000;
const submissions = new Map<string, { count: number; until: number }>();

function parseApplicationPayload(body: unknown): RecruitmentPayload | string {
  const b = (body ?? {}) as Record<string, unknown>;
  const ic_name = String(b.ic_name ?? '').trim();
  const discord_tag = String(b.discord_tag ?? '').trim();
  const active_hours = String(b.active_hours ?? '').trim();
  const rp_experience = String(b.rp_experience ?? '').trim();
  const reason = String(b.reason ?? '').trim();
  const rawAge = b.ooc_age;

  let ooc_age: number | null = null;
  if (rawAge !== undefined && rawAge !== null && String(rawAge).trim() !== '') {
    const parsed = Number(rawAge);
    if (!Number.isInteger(parsed) || parsed < 10 || parsed > 99) {
      return 'Umur OOC harus berupa angka antara 10 hingga 99.';
    }
    ooc_age = parsed;
  }

  if (ic_name.length < 2 || ic_name.length > 80) {
    return 'Nama In-Character wajib diisi (2–80 karakter).';
  }
  if (discord_tag.length < 2 || discord_tag.length > 80) {
    return 'Username / Tag Discord wajib diisi (2–80 karakter).';
  }
  if (active_hours.length > 120 || rp_experience.length > 1000 || reason.length > 2000) {
    return 'Panjang teks melebihi batas yang diizinkan.';
  }
  if (!reason) {
    return 'Alasan ingin bergabung wajib diisi.';
  }

  return { ic_name, ooc_age, discord_tag, active_hours, rp_experience, reason };
}

function isDiscordWebhookUrl(url: string): boolean {
  return /^https:\/\/(?:discord\.com|discordapp\.com|canary\.discord\.com|ptb\.discord\.com)\/api\/webhooks\/\d+\/[A-Za-z0-9_-]+/.test(
    url
  );
}

async function notifyDiscordWebhook(app: RecruitmentApplication): Promise<void> {
  try {
    const content = await getSiteContent().catch(() => null);
    const webhookUrl = (content?.joinModal?.discordWebhookUrl || process.env.DISCORD_RECRUITMENT_WEBHOOK_URL || '').trim();
    if (!webhookUrl || !isDiscordWebhookUrl(webhookUrl)) return;

    const goldHex = (content?.theme?.gold || '#C99A54').replace('#', '');
    const colorInt = /^[0-9a-fA-F]{6}$/.test(goldHex) ? parseInt(goldHex, 16) : 0xc99a54;
    const brandName = content?.brand?.name || 'Los Siniestros';

    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(3500),
      body: JSON.stringify({
        username: `${brandName} Recruitment`,
        embeds: [
          {
            title: `Pendaftaran Baru (#${app.id})`,
            color: colorInt,
            fields: [
              { name: 'Nama IC', value: app.ic_name, inline: true },
              { name: 'Discord', value: app.discord_tag, inline: true },
              { name: 'Umur OOC', value: app.ooc_age ? `${app.ooc_age} th` : '-', inline: true },
              { name: 'Jam Aktif', value: app.active_hours || '-', inline: false },
              { name: 'Pengalaman RP', value: app.rp_experience || '-', inline: false },
              { name: 'Alasan Bergabung', value: app.reason.slice(0, 1000), inline: false },
            ],
            timestamp: app.created_at || new Date().toISOString(),
          },
        ],
      }),
    });
  } catch (err) {
    console.warn('[recruitment-webhook-warning]', err);
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store');

  try {
    if (req.method === 'POST') {
      // Honeypot: the form hides this field, so only bots fill it in.
      if ((req.body as { hp_check?: unknown } | undefined)?.hp_check) {
        return res.status(400).json({ error: 'Lamaran ditolak.' });
      }
      const payload = parseApplicationPayload(req.body);
      if (typeof payload === 'string') return res.status(400).json({ error: payload });
      const ip = clientIp(req);
      const now = Date.now();
      const record = submissions.get(ip);
      const active = record && record.until > now ? record : undefined;
      if (active && active.count >= MAX_SUBMISSIONS) {
        res.setHeader('Retry-After', Math.ceil((active.until - now) / 1000));
        return res.status(429).json({ error: 'Terlalu banyak lamaran. Coba lagi dalam 1 jam.' });
      }
      // Counted before the insert so parallel requests cannot slip past the limit.
      submissions.set(ip, { count: (active?.count ?? 0) + 1, until: active?.until ?? now + WINDOW_MS });
      const created = await createApplication(payload);
      await notifyDiscordWebhook(created);
      return res.status(201).json(created);
    }

    if (!['GET', 'PATCH', 'PUT', 'DELETE'].includes(req.method ?? '')) {
      res.setHeader('Allow', 'GET, POST, PATCH, PUT, DELETE');
      return res.status(405).json({ error: 'Method not allowed' });
    }

    if (!(await requireAdmin(req, res))) return;

    if (req.method === 'GET') {
      const status = req.query?.status ? String(req.query.status) : undefined;
      const items = await listApplications(status);
      return res.status(200).json({ items });
    }

    const id = parseId(req.query?.id);
    if (!id) return res.status(400).json({ error: 'ID lamaran tidak valid.' });

    if (req.method === 'PATCH' || req.method === 'PUT') {
      const b = (req.body ?? {}) as Record<string, unknown>;
      const patch: { status?: RecruitmentStatus; admin_notes?: string } = {};
      if (b.status !== undefined) {
        const s = String(b.status) as RecruitmentStatus;
        if (!VALID_STATUSES.has(s)) return res.status(400).json({ error: 'Status lamaran tidak valid.' });
        patch.status = s;
      }
      if (b.admin_notes !== undefined) {
        patch.admin_notes = String(b.admin_notes ?? '').slice(0, 1000);
      }
      const updated = await updateApplication(id, patch);
      if (!updated) return res.status(404).json({ error: 'Data lamaran tidak ditemukan.' });
      return res.status(200).json(updated);
    }

    const deleted = await deleteApplication(id);
    if (!deleted) return res.status(404).json({ error: 'Data lamaran tidak ditemukan.' });
    return res.status(200).json({ deleted: true, id });
  } catch (err) {
    console.error('[recruitment]', err);
    return res.status(500).json({ error: 'Gagal memproses data rekrutmen.' });
  }
}
