import { del } from '@vercel/blob';
import fs from 'node:fs/promises';
import path from 'node:path';
import { readReferences } from './db.js';
import type { SiteContent } from '../../src/types/content.js';

export function isVercelBlobUrl(url: string): boolean {
  return url.includes('.public.blob.vercel-storage.com') || url.includes('.blob.vercel-storage.com');
}

export function isDiskUploadUrl(url: string): boolean {
  return url.startsWith('/uploads/');
}

export function isManagedStorageUrl(url: string): boolean {
  if (!url) return false;
  return isVercelBlobUrl(url) || isDiskUploadUrl(url);
}

export async function deleteManagedImage(url: string | undefined | null): Promise<boolean> {
  if (!url || !isManagedStorageUrl(url)) return false;

  if (process.env.BLOB_READ_WRITE_TOKEN && isVercelBlobUrl(url)) {
    try {
      await del(url);
      return true;
    } catch (err) {
      console.warn('[storage-delete-blob-warning]', err);
      return false;
    }
  }

  if (process.env.UPLOAD_DIR && isDiskUploadUrl(url)) {
    const filename = path.basename(url);
    if (!filename) return false;
    try {
      await fs.unlink(path.join(path.resolve(process.env.UPLOAD_DIR), filename));
      return true;
    } catch {
      return false;
    }
  }

  return false;
}

// Call after the database change is saved: one file can be used in several places.
export async function deleteUnusedImage(...urls: (string | undefined | null)[]): Promise<void> {
  const managed = urls.filter((u): u is string => Boolean(u && isManagedStorageUrl(u)));
  if (managed.length === 0) return;
  const references = await readReferences();
  await Promise.all(managed.filter((u) => !references.includes(u)).map(deleteManagedImage));
}

const ORPHAN_MIN_AGE_MS = 24 * 60 * 60 * 1000;

// Young files are kept: they may belong to a form that has not been saved yet.
export function selectOrphanUrls(
  blobs: { url: string; uploadedAt: Date }[],
  references: string,
  now = Date.now()
): string[] {
  return blobs
    .filter((b) => now - b.uploadedAt.getTime() > ORPHAN_MIN_AGE_MS && !references.includes(b.url))
    .map((b) => b.url);
}

export function collectSiteImageUrls(content: SiteContent): Set<string> {
  const urls = [
    content.brand?.logoUrl,
    content.hero?.bgImageUrl,
    content.hero?.characterImageUrl,
    content.story?.chapter1?.imageUrl,
    content.story?.chapter2?.imageUrl,
    content.territory?.bgImageUrl,
    content.seo?.ogImageUrl,
  ];
  return new Set(urls.filter((u): u is string => Boolean(u && u.trim())));
}
