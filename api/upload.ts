import type { VercelRequest, VercelResponse } from '@vercel/node';
import { put } from '@vercel/blob';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { requireAdmin } from './_lib/auth.js';
import { deleteManagedImage } from './_lib/storage.js';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const OG_ALLOWED_TYPES = new Set(['image/jpeg', 'image/png']);
const MAX_BYTES = 4 * 1024 * 1024; // 4 MB
const OG_MAX_BYTES = 200 * 1024; // 200 KB

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'DELETE') {
    if (!(await requireAdmin(req, res))) return;
    const body = (req.body ?? {}) as { url?: string };
    const url = String(body.url ?? '').trim();
    if (!url) {
      return res.status(400).json({ error: 'URL gambar wajib diisi.' });
    }
    const deleted = await deleteManagedImage(url);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ deleted });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, DELETE');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!(await requireAdmin(req, res))) return;

  try {
    const body = (req.body ?? {}) as {
      filename?: string;
      contentType?: string;
      dataBase64?: string;
      previousUrl?: string;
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

    const safeName = String(body.filename ?? 'upload.webp')
      .toLowerCase()
      .replace(/[^a-z0-9._-]/g, '-')
      .slice(0, 64);

    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blob = await put(`los-siniestros/${safeName}`, buffer, {
        access: 'public',
        contentType,
        addRandomSuffix: true,
      });

      if (body.previousUrl) {
        await deleteManagedImage(body.previousUrl);
      }

      return res.status(200).json({ url: blob.url, storage: 'vercel-blob' });
    }

    if (process.env.UPLOAD_DIR) {
      const uploadDir = path.resolve(process.env.UPLOAD_DIR);
      await fs.mkdir(uploadDir, { recursive: true });
      const uniqueName = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}-${safeName}`;
      await fs.writeFile(path.join(uploadDir, uniqueName), buffer);
      if (body.previousUrl) {
        await deleteManagedImage(body.previousUrl);
      }
      return res.status(200).json({ url: `/uploads/${uniqueName}`, storage: 'docker-volume' });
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
