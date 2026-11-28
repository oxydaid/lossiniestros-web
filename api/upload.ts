import type { VercelRequest, VercelResponse } from '@vercel/node';
import { del, put } from '@vercel/blob';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { requireAdmin } from './_lib/auth.js';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const MAX_BYTES = 4 * 1024 * 1024; // 4 MB

function isVercelBlobUrl(url: string): boolean {
  return url.includes('.public.blob.vercel-storage.com') || url.includes('.blob.vercel-storage.com');
}

async function safeDeletePreviousDiskUpload(previousUrl: string | undefined, uploadDir: string) {
  if (!previousUrl || !previousUrl.startsWith('/uploads/')) return;
  const targetName = path.basename(previousUrl);
  if (!targetName) return;
  try {
    await fs.unlink(path.join(uploadDir, targetName));
  } catch {
    // Ignore missing previous file
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!(await requireAdmin(req, res))) return;

  try {
    const body = (req.body ?? {}) as {
      filename?: string;
      contentType?: string;
      dataBase64?: string;
      previousUrl?: string;
    };

    const contentType = String(body.contentType ?? '');
    if (!ALLOWED_TYPES.has(contentType)) {
      return res.status(400).json({
        error: 'Format gambar tidak didukung. Gunakan JPG, PNG, WebP, atau AVIF.',
      });
    }

    const base64 = String(body.dataBase64 ?? '').replace(/^data:[^;]+;base64,/, '');
    if (!base64) {
      return res.status(400).json({ error: 'Data gambar kosong.' });
    }

    const buffer = Buffer.from(base64, 'base64');
    if (buffer.byteLength === 0 || buffer.byteLength > MAX_BYTES) {
      return res.status(400).json({
        error: 'Ukuran gambar maksimal 4 MB.',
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

      if (body.previousUrl && isVercelBlobUrl(body.previousUrl)) {
        try {
          await del(body.previousUrl);
        } catch (err) {
          console.warn('[blob-cleanup-warning]', err);
        }
      }

      return res.status(200).json({ url: blob.url, storage: 'vercel-blob' });
    }

    if (process.env.UPLOAD_DIR) {
      const uploadDir = path.resolve(process.env.UPLOAD_DIR);
      await fs.mkdir(uploadDir, { recursive: true });
      const uniqueName = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}-${safeName}`;
      await fs.writeFile(path.join(uploadDir, uniqueName), buffer);
      await safeDeletePreviousDiskUpload(body.previousUrl, uploadDir);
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
