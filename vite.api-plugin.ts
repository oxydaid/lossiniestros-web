import type { Plugin, ViteDevServer } from 'vite';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { URL } from 'node:url';
import path from 'node:path';
import { loadEnv } from 'vite';

interface RouteMatch {
  file: string;
  params: Record<string, string>;
}

function matchApiRoute(pathname: string): RouteMatch | null {
  if (pathname === '/api/health') return { file: './api/health.ts', params: {} };
  if (pathname === '/api/bootstrap') return { file: './api/bootstrap.ts', params: {} };
  if (pathname === '/api/content') return { file: './api/content.ts', params: {} };
  if (pathname === '/api/members') return { file: './api/members/index.ts', params: {} };
  if (pathname === '/api/divisions') return { file: './api/divisions.ts', params: {} };
  if (pathname === '/api/ranks') return { file: './api/ranks.ts', params: {} };
  if (pathname === '/api/gallery') return { file: './api/gallery.ts', params: {} };
  if (pathname === '/api/recruitment') return { file: './api/recruitment.ts', params: {} };
  if (pathname === '/api/upload') return { file: './api/upload.ts', params: {} };

  const authMatch = pathname.match(/^\/api\/auth\/([^/]+)$/);
  if (authMatch) {
    return {
      file: './api/auth/[action].ts',
      params: { action: decodeURIComponent(authMatch[1]) },
    };
  }

  const memberIdMatch = pathname.match(/^\/api\/members\/([^/]+)$/);
  if (memberIdMatch) {
    return {
      file: './api/members/[id].ts',
      params: { id: decodeURIComponent(memberIdMatch[1]) },
    };
  }

  const divisionIdMatch = pathname.match(/^\/api\/divisions\/([^/]+)$/);
  if (divisionIdMatch) {
    return {
      file: './api/divisions.ts',
      params: { id: decodeURIComponent(divisionIdMatch[1]) },
    };
  }

  const rankIdMatch = pathname.match(/^\/api\/ranks\/([^/]+)$/);
  if (rankIdMatch) {
    return {
      file: './api/ranks.ts',
      params: { id: decodeURIComponent(rankIdMatch[1]) },
    };
  }

  return null;
}

function readRawBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  if (!cookieHeader) return {};
  return cookieHeader.split(';').reduce<Record<string, string>>((acc, pair) => {
    const idx = pair.indexOf('=');
    if (idx > 0) {
      const key = pair.slice(0, idx).trim();
      const val = decodeURIComponent(pair.slice(idx + 1).trim());
      acc[key] = val;
    }
    return acc;
  }, {});
}

export function vercelApiDevPlugin(): Plugin {
  return {
    name: 'vercel-api-dev-middleware',
    configureServer(server: ViteDevServer) {
      const env = loadEnv('development', process.cwd(), '');
      for (const [k, v] of Object.entries(env)) {
        if (!(k in process.env)) process.env[k] = v;
      }

      server.middlewares.use(async (req: IncomingMessage, res: ServerResponse, next) => {
        if (!req.url || !req.url.startsWith('/api/')) {
          return next();
        }

        const parsedUrl = new URL(req.url, 'http://localhost');
        const matched = matchApiRoute(parsedUrl.pathname);
        if (!matched) {
          res.statusCode = 404;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'API route not found' }));
          return;
        }

        try {
          const query: Record<string, string | string[]> = { ...matched.params };
          parsedUrl.searchParams.forEach((value, key) => {
            const existing = query[key];
            if (existing === undefined) {
              query[key] = value;
            } else if (Array.isArray(existing)) {
              existing.push(value);
            } else {
              query[key] = [existing, value];
            }
          });

          const rawBody =
            req.method && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method.toUpperCase())
              ? await readRawBody(req)
              : '';

          let parsedBody: unknown = undefined;
          if (rawBody) {
            try {
              parsedBody = JSON.parse(rawBody);
            } catch {
              parsedBody = rawBody;
            }
          }

          const vercelReq = Object.assign(req, {
            query,
            cookies: parseCookies(req.headers.cookie),
            body: parsedBody,
          });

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
          });

          const modPath = path.resolve(process.cwd(), matched.file);
          const mod = await server.ssrLoadModule(modPath);
          await mod.default(vercelReq, vercelRes);
        } catch (err) {
          console.error('[api-dev-middleware]', err);
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                error: err instanceof Error ? err.message : 'Internal server error',
              })
            );
          }
        }
      });
    },
  };
}
