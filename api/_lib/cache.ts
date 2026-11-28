import type { VercelResponse } from '@vercel/node';

export function applyReadCacheHeaders(res: VercelResponse, bypassCache: boolean): void {
  if (bypassCache) {
    res.setHeader('Cache-Control', 'no-store, max-age=0');
  } else {
    res.setHeader('Cache-Control', 'public, max-age=30, s-maxage=300, stale-while-revalidate=600');
  }
}
