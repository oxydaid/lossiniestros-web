import type { VercelRequest, VercelResponse } from '@vercel/node';
import fs from 'node:fs/promises';
import path from 'node:path';
import { getSiteContent } from './_lib/db.js';
import { DEFAULT_SITE_CONTENT } from './_lib/defaults.js';
import { injectSeoIntoHtml } from './_lib/og.js';
import { storyPageMeta } from './_lib/stories.js';
import type { SiteContent } from '../src/types/content.js';

let cachedTemplate: string | null = null;

async function getHtmlTemplate(): Promise<string> {
  if (cachedTemplate) return cachedTemplate;
  const candidates = [
    path.resolve(process.cwd(), 'dist', '_app.html'),
    path.resolve(process.cwd(), 'dist', 'index.html'),
    path.resolve(process.cwd(), 'index.html'),
  ];
  for (const filePath of candidates) {
    try {
      const content = await fs.readFile(filePath, 'utf8');
      if (content) {
        cachedTemplate = content;
        return content;
      }
    } catch {
      // Try next candidate
    }
  }
  throw new Error('Frontend HTML template not found.');
}

function getRequestOrigin(req: VercelRequest): string {
  const protoHeader = String(req.headers['x-forwarded-proto'] ?? 'https').split(',')[0].trim();
  const hostHeader = String(req.headers['x-forwarded-host'] ?? req.headers.host ?? '').split(',')[0].trim();
  if (!hostHeader) return 'https://lossiniestros.vercel.app';
  return `${protoHeader}://${hostHeader}`;
}

function getRequestedPath(req: VercelRequest): string {
  const qPath = req.query?.path;
  if (typeof qPath === 'string' && qPath.trim()) {
    return qPath.startsWith('/') ? qPath : `/${qPath}`;
  }
  if (Array.isArray(qPath) && qPath[0]) {
    return qPath[0].startsWith('/') ? qPath[0] : `/${qPath[0]}`;
  }
  return (req.url || '/').split('?')[0] || '/';
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).send('Method not allowed');
  }

  try {
    let usedFallback = false;
    const [template, content, page] = await Promise.all([
      getHtmlTemplate(),
      getSiteContent().catch((): SiteContent => {
        usedFallback = true;
        return structuredClone(DEFAULT_SITE_CONTENT);
      }),
      storyPageMeta(getRequestedPath(req)).catch(() => {
        usedFallback = true;
        return undefined;
      }),
    ]);

    const html = injectSeoIntoHtml(
      template,
      content,
      getRequestedPath(req),
      getRequestOrigin(req),
      page
    );

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    // A database hiccup must not pin default meta tags in the CDN.
    res.setHeader(
      'Cache-Control',
      usedFallback ? 'no-store' : 'public, max-age=0, s-maxage=60, stale-while-revalidate=300'
    );
    return res.status(200).send(req.method === 'HEAD' ? '' : html);
  } catch (err) {
    return res.status(500).send(
      err instanceof Error ? err.message : 'Failed to render page'
    );
  }
}
