import http from 'node:http';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { URL } from 'node:url';
import { gzip } from 'node:zlib';
import { promisify } from 'node:util';
import type { VercelRequest, VercelResponse } from '@vercel/node';

import healthHandler from './api/health';
import bootstrapHandler from './api/bootstrap';
import authActionHandler from './api/auth/[action]';
import contentHandler from './api/content';
import membersIndexHandler from './api/members/index';
import memberIdHandler from './api/members/[id]';
import divisionsHandler from './api/divisions';
import ranksHandler from './api/ranks';
import galleryHandler from './api/gallery';
import recruitmentHandler from './api/recruitment';
import { storyPageMeta } from './api/_lib/stories';
import uploadHandler from './api/upload';
import { closeDatabase, getSiteContent } from './api/_lib/db';
import { DEFAULT_SITE_CONTENT } from './api/_lib/defaults';
import { injectSeoIntoHtml } from './api/_lib/og';
import type { SiteContent } from './src/types/content';

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const DIST_DIR = path.resolve(process.cwd(), 'dist');
const UPLOAD_DIR = process.env.UPLOAD_DIR ? path.resolve(process.env.UPLOAD_DIR) : null;
const MAX_BODY_BYTES = 6 * 1024 * 1024; // 6 MB

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
};

const gzipAsync = promisify(gzip);
const COMPRESSIBLE = /^(text\/|application\/(javascript|json|xml)|image\/svg)/;

function parseCookies(header: string | undefined): Record<string, string> {
  if (!header) return {};
  return header.split(';').reduce<Record<string, string>>((acc, pair) => {
    const idx = pair.indexOf('=');
    if (idx > 0) {
      const k = pair.slice(0, idx).trim();
      const v = decodeURIComponent(pair.slice(idx + 1).trim());
      acc[k] = v;
    }
    return acc;
  }, {});
}

function readBody(req: http.IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    req.on('data', (chunk: Buffer) => {
      total += chunk.byteLength;
      if (total > MAX_BODY_BYTES) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

async function maybeGzip(res: http.ServerResponse, data: Buffer): Promise<Buffer> {
  res.setHeader('Vary', 'Accept-Encoding');
  if (!String(res.req.headers['accept-encoding'] ?? '').includes('gzip')) return data;
  res.setHeader('Content-Encoding', 'gzip');
  // shortcut: compressed per request; cache or precompress if CPU shows up under load.
  return gzipAsync(data);
}

async function serveFile(res: http.ServerResponse, filePath: string, cacheControl: string): Promise<boolean> {
  try {
    const stat = await fs.stat(filePath);
    if (!stat.isFile()) return false;
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    let data: Buffer = await fs.readFile(filePath);
    if (COMPRESSIBLE.test(contentType)) data = await maybeGzip(res, data);
    res.statusCode = 200;
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Length', data.byteLength);
    res.setHeader('Cache-Control', cacheControl);
    res.end(data);
    return true;
  } catch {
    return false;
  }
}

function setSecurityHeaders(res: http.ServerResponse) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
}

async function handleApi(req: http.IncomingMessage, res: http.ServerResponse, parsedUrl: URL) {
  const pathname = parsedUrl.pathname;
  const query: Record<string, string | string[]> = {};
  parsedUrl.searchParams.forEach((value, key) => {
    const existing = query[key];
    if (existing === undefined) query[key] = value;
    else if (Array.isArray(existing)) existing.push(value);
    else query[key] = [existing, value];
  });

  let handler: ((req: VercelRequest, res: VercelResponse) => unknown) | null = null;
  if (pathname === '/api/health') handler = healthHandler;
  else if (pathname === '/api/bootstrap') handler = bootstrapHandler;
  else if (pathname === '/api/content') handler = contentHandler;
  else if (pathname === '/api/members') handler = membersIndexHandler;
  else if (pathname === '/api/divisions') handler = divisionsHandler;
  else if (pathname === '/api/ranks') handler = ranksHandler;
  else if (pathname === '/api/gallery') handler = galleryHandler;
  else if (pathname === '/api/recruitment') handler = recruitmentHandler;
  else if (pathname === '/api/upload') handler = uploadHandler;
  else {
    const authMatch = pathname.match(/^\/api\/auth\/([^/]+)$/);
    const memberMatch = pathname.match(/^\/api\/members\/([^/]+)$/);
    const divisionMatch = pathname.match(/^\/api\/divisions\/([^/]+)$/);
    const rankMatch = pathname.match(/^\/api\/ranks\/([^/]+)$/);
    if (authMatch) {
      query.action = decodeURIComponent(authMatch[1]);
      handler = authActionHandler;
    } else if (memberMatch) {
      query.id = decodeURIComponent(memberMatch[1]);
      handler = memberIdHandler;
    } else if (divisionMatch) {
      query.id = decodeURIComponent(divisionMatch[1]);
      handler = divisionsHandler;
    } else if (rankMatch) {
      query.id = decodeURIComponent(rankMatch[1]);
      handler = ranksHandler;
    }
  }

  if (!handler) {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'API route not found' }));
    return;
  }

  let parsedBody: unknown = undefined;
  if (req.method && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method.toUpperCase())) {
    const raw = await readBody(req);
    if (raw) {
      try {
        parsedBody = JSON.parse(raw);
      } catch {
        parsedBody = raw;
      }
    }
  }

  const vercelReq = Object.assign(req, {
    query,
    cookies: parseCookies(req.headers.cookie),
    body: parsedBody,
  }) as unknown as VercelRequest;

  const vercelRes = Object.assign(res, {
    status(code: number) {
      res.statusCode = code;
      return vercelRes;
    },
    json(payload: unknown) {
      if (!res.headersSent) {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
      }
      res.end(JSON.stringify(payload));
      return vercelRes;
    },
    send(payload: unknown) {
      if (typeof payload === 'object' && payload !== null) {
        return vercelRes.json(payload);
      }
      res.end(String(payload ?? ''));
      return vercelRes;
    },
  }) as unknown as VercelResponse;

  await handler(vercelReq, vercelRes);
}

const server = http.createServer(async (req, res) => {
  try {
    setSecurityHeaders(res);
    const parsedUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = decodeURIComponent(parsedUrl.pathname);

    if (pathname.startsWith('/api/')) {
      await handleApi(req, res, parsedUrl);
      return;
    }

    // Serve uploaded media stored in Docker volume when UPLOAD_DIR is configured
    if (UPLOAD_DIR && pathname.startsWith('/uploads/')) {
      const safeRel = path.normalize(pathname.replace(/^\/uploads\//, '')).replace(/^(\.\.(\/|\\|$))+/, '');
      const uploadFile = path.resolve(UPLOAD_DIR, safeRel);
      if (uploadFile.startsWith(UPLOAD_DIR + path.sep) && (await serveFile(res, uploadFile, 'public, max-age=86400'))) {
        return;
      }
      res.statusCode = 404;
      res.end('Not found');
      return;
    }

    // Serve built Vite static assets (skip index.html so SPA routes receive dynamic Open Graph tags)
    if (pathname !== '/' && pathname !== '/index.html') {
      const safeDistFile = path.resolve(DIST_DIR, pathname.replace(/^\/+/, ''));
      if (safeDistFile.startsWith(DIST_DIR + path.sep) && existsSync(safeDistFile)) {
        const cache = pathname.startsWith('/assets/')
          ? 'public, max-age=31536000, immutable'
          : pathname.startsWith('/images/')
            ? 'public, max-age=86400'
            : 'no-cache';
        if (await serveFile(res, safeDistFile, cache)) return;
      }
    }

    // SPA History Fallback with dynamic Open Graph meta injection
    const indexPath = path.join(DIST_DIR, 'index.html');
    if (existsSync(indexPath)) {
      const [template, content, page] = await Promise.all([
        fs.readFile(indexPath, 'utf8'),
        getSiteContent().catch((): SiteContent => structuredClone(DEFAULT_SITE_CONTENT)),
        storyPageMeta(pathname).catch(() => undefined),
      ]);
      const protoHeader = String(req.headers['x-forwarded-proto'] ?? 'http').split(',')[0].trim();
      const hostHeader = String(req.headers['x-forwarded-host'] ?? req.headers.host ?? 'localhost').split(',')[0].trim();
      const html = injectSeoIntoHtml(template, content, pathname, `${protoHeader}://${hostHeader}`, page);
      res.statusCode = 200;
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      res.end(await maybeGzip(res, Buffer.from(html)));
      return;
    }

    res.statusCode = 500;
    res.end('Frontend build (dist/index.html) not found.');
  } catch (err) {
    console.error('[server-error]', err);
    if (!res.headersSent) {
      res.statusCode = err instanceof Error && err.message === 'Payload too large' ? 413 : 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: err instanceof Error ? err.message : 'Internal server error' }));
    }
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Los Siniestros server running on http://${HOST}:${PORT}`);
});

async function shutdown(signal: string) {
  console.log(`Received ${signal}, shutting down...`);
  server.close(async () => {
    await closeDatabase();
    process.exit(0);
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
