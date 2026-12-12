// SSRP stories. Served through api/gallery.ts (?type=ssrp) to stay under Vercel's function limit.
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAdmin } from './auth.js';
import { applyReadCacheHeaders } from './cache.js';
import { createStory, deleteStory, getStory, listStories, updateStory } from './db.js';
import type { PageMeta } from './og.js';
import { deleteUnusedImage } from './storage.js';
import type { StoryPayload } from '../../src/types/content.js';

const MAX_PANELS = 60;
const MAX_TEXT = 5000;
const IMAGE_URL = /^(https?:\/\/|\/|data:image\/)/;

function parsePayload(body: unknown): StoryPayload | string {
  const b = (body ?? {}) as Record<string, unknown>;
  const title = String(b.title ?? '').trim();
  const story_date = String(b.story_date ?? '').trim();
  const participants = String(b.participants ?? '').trim();
  const narrative = String(b.narrative ?? '').trim();
  if (!title) return 'Judul cerita wajib diisi.';
  if (narrative.length > MAX_TEXT) return `Narasi maksimal ${MAX_TEXT} karakter.`;
  if (story_date && !/^\d{4}-\d{2}-\d{2}$/.test(story_date)) return 'Format tanggal tidak valid.';
  if (!Array.isArray(b.panels) || b.panels.length === 0) return 'Cerita butuh minimal satu panel.';
  if (b.panels.length > MAX_PANELS) return `Maksimal ${MAX_PANELS} panel per cerita.`;

  const panels = b.panels.map((p: Record<string, unknown> | null) => ({
    image_url: String(p?.image_url ?? '').trim(),
    text: String(p?.text ?? '').trim(),
  }));
  if (panels.some((p) => !IMAGE_URL.test(p.image_url))) return 'Setiap panel wajib punya gambar.';
  if (panels.some((p) => p.text.length > MAX_TEXT)) return `Teks panel maksimal ${MAX_TEXT} karakter.`;
  return { title, story_date, participants, narrative, panels };
}

/** Link preview for a single story page, so Discord shows its title and first photo. */
export async function storyPageMeta(pathname: string): Promise<PageMeta | undefined> {
  const id = Number(pathname.match(/^\/ssrp\/(\d{1,9})\/?$/)?.[1]);
  if (!id) return undefined;
  const story = await getStory(id);
  if (!story) return undefined;
  const firstLine = story.panels.find((p) => p.text)?.text.split('\n')[0] ?? '';
  return {
    title: story.title,
    description: (story.participants ? `Bersama ${story.participants}. ` : '') + firstLine.slice(0, 160),
    image: story.panels[0]?.image_url ?? '',
  };
}

export async function handleStories(req: VercelRequest, res: VercelResponse) {
  const rawId = req.query?.id;
  const id = Number(rawId);
  const validId = Number.isInteger(id) && id > 0;

  if (req.method === 'GET') {
    const isFresh = String(req.query?.fresh ?? '') === '1';
    if (rawId === undefined) {
      const items = await listStories();
      applyReadCacheHeaders(res, isFresh);
      return res.status(200).json({ items });
    }
    const story = validId ? await getStory(id) : null;
    if (!story) return res.status(404).json({ error: 'Cerita tidak ditemukan.' });
    applyReadCacheHeaders(res, isFresh);
    return res.status(200).json(story);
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
    return res.status(201).json(await createStory(payload));
  }

  if (!validId) return res.status(400).json({ error: 'ID cerita tidak valid.' });

  if (req.method === 'PUT') {
    const payload = parsePayload(req.body);
    if (typeof payload === 'string') return res.status(400).json({ error: payload });
    const result = await updateStory(id, payload);
    if (!result) return res.status(404).json({ error: 'Cerita tidak ditemukan.' });
    await deleteUnusedImage(...result.previous.panels.map((p) => p.image_url));
    return res.status(200).json(result.story);
  }

  const removed = await deleteStory(id);
  if (!removed) return res.status(404).json({ error: 'Cerita tidak ditemukan.' });
  await deleteUnusedImage(...removed.panels.map((p) => p.image_url));
  return res.status(200).json({ deleted: true, id });
}
