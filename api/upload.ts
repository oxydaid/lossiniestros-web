import type { VercelRequest, VercelResponse } from '@vercel/node';
import { del, list, put } from '@vercel/blob';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { requireAdmin, verifyPasswordMatch } from './_lib/auth.js';
import { getSiteContent, isDatabaseConfigured, listMembers } from './_lib/db.js';
import { selectOrphanUrls } from './_lib/storage.js';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const OG_ALLOWED_TYPES = new Set(['image/jpeg', 'image/png']);
const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
};
const MAX_BYTES = 4 * 1024 * 1024; // 4 MB
const OG_MAX_BYTES = 200 * 1024; // 200 KB

// Every saved place a blob URL can appear, as one string (includes images inside member bios).
async function readReferences(): Promise<string> {
  const saved: unknown[] = [await getSiteContent()];
  for (let page = 1, totalPages = 1; page <= totalPages; page++) {
    const res = await listMembers({ limit: 200, page, includeDivisions: false });
    saved.push(res.items);
    totalPages = res.totalPages;
  }
  return JSON.stringify(saved);
}

// Called daily by Vercel Cron, which sends CRON_SECRET as a bearer token.
async function cleanupOrphans(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store');
  const secret = process.env.CRON_SECRET;
  if (!secret || !verifyPasswordMatch(String(req.headers.authorization ?? ''), `Bearer ${secret}`)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  // Without a database the references are only defaults, so every upload would look unused.
  if (!process.env.BLOB_READ_WRITE_TOKEN || !isDatabaseConfigured()) {
    return res.status(503).json({ error: 'Pembersihan butuh DATABASE_URL dan BLOB_READ_WRITE_TOKEN.' });
  }

  try {
    const blobs: { url: string; uploadedAt: Date }[] = [];
    let cursor: string | undefined;
    do {
      const page = await list({ prefix: 'los-siniestros/', cursor });
      blobs.push(...page.blobs);
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);

    // Read after listing, so a file saved in the meantime still counts as used.
    const orphans = selectOrphanUrls(blobs, await readReferences());
    if (orphans.length > 0) await del(orphans);
    console.log(`[blob-cleanup] scanned=${blobs.length} deleted=${orphans.length}`);
    return res.status(200).json({ scanned: blobs.length, deleted: orphans.length });
  } catch (err) {
    console.error('[blob-cleanup]', err);
    return res.status(500).json({ error: 'Pembersihan gagal.' });
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') return cleanupOrphans(req, res);

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!(await requireAdmin(req, res))) return;

  try {
    const body = (req.body ?? {}) as {
      filename?: string;
      contentType?: string;
      dataBase64?: string;
      preset?: 'default' | 'opengraph';
    };

    const isOpenGraph = body.preset === 'opengraph';
    const contentType = String(body.contentType ?? '');
    if (isOpenGraph) {
      if (!OG_ALLOWED_TYPES.has(contentType)) {
        return res.status(400).json({
          error: 'Gambar Open Graph harus berformat JPG atau PNG agar dikenali sosial media.',
        });
      }
    } else if (!ALLOWED_TYPES.has(contentType)) {
      return res.status(400).json({
        error: 'Format gambar tidak didukung. Gunakan JPG, PNG, WebP, atau AVIF.',
      });
    }

    const base64 = String(body.dataBase64 ?? '').replace(/^data:[^;]+;base64,/, '');
    if (!base64) {
      return res.status(400).json({ error: 'Data gambar kosong.' });
    }

    const buffer = Buffer.from(base64, 'base64');
    const maxLimit = isOpenGraph ? OG_MAX_BYTES : MAX_BYTES;
    if (buffer.byteLength === 0 || buffer.byteLength >= (isOpenGraph ? OG_MAX_BYTES : MAX_BYTES + 1)) {
      return res.status(400).json({
        error: isOpenGraph
          ? 'Ukuran gambar Open Graph wajib di bawah 200 KB.'
          : `Ukuran gambar maksimal ${Math.round(maxLimit / (1024 * 1024))} MB.`,
      });
    }

    const baseName = String(body.filename ?? 'upload')
      .toLowerCase()
      .replace(/\.[^.]*$/, '')
      .replace(/[^a-z0-9_-]/g, '-')
      .slice(0, 60);
    const safeName = `${baseName || 'upload'}.${EXTENSIONS[contentType]}`;

    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blob = await put(`los-siniestros/${safeName}`, buffer, {
        access: 'public',
        contentType,
        addRandomSuffix: true,
      });
      return res.status(200).json({ url: blob.url, storage: 'vercel-blob' });
    }

    if (process.env.UPLOAD_DIR) {
      const uploadDir = path.resolve(process.env.UPLOAD_DIR);
      await fs.mkdir(uploadDir, { recursive: true });
      const uniqueName = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}-${safeName}`;
      await fs.writeFile(path.join(uploadDir, uniqueName), buffer);      return res.status(200).json({ url: `/uploads/${uniqueName}`, storage: 'docker-volume' });
    }

    if (process.env.VERCEL) {
      return res.status(503).json({
        error: 'BLOB_READ_WRITE_TOKEN belum diatur di Vercel Storage.',
      });
    }

    // Local development fallback when BLOB_READ_WRITE_TOKEN / UPLOAD_DIR is not configured
    const dataUrl = `data:${contentType};base64,${buffer.toString('base64')}`;
    return res.status(200).json({ url: dataUrl, storage: 'local-inline' });
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Gagal mengunggah gambar.',
    });
  }
}
