import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import type { VercelRequest, VercelResponse } from '@vercel/node';

const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'lst-'));
const dbFile = path.join(dir, 'db.json');
Object.assign(process.env, { LOCAL_DB_PATH: dbFile, ADMIN_PASSWORD: 'right', UPLOAD_DIR: dir });
delete process.env.DATABASE_URL;
delete process.env.BLOB_READ_WRITE_TOKEN;
delete process.env.VERCEL;

// Imported after the env is set: db.ts reads LOCAL_DB_PATH at load time.
const db = await import('../api/_lib/db');
const auth = (await import('../api/auth/[action]')).default;
const upload = (await import('../api/upload')).default;
const { selectOrphanUrls } = await import('../api/_lib/storage');
const { signAdminToken } = await import('../api/_lib/auth');

async function call(handler: (q: VercelRequest, s: VercelResponse) => unknown, req: object) {
  const out = { code: 0, body: {} as Record<string, string> };
  const res = {
    setHeader() {},
    status(c: number) { out.code = c; return res; },
    json(b: Record<string, string>) { out.body = b; return res; },
  };
  await handler(req as VercelRequest, res as unknown as VercelResponse);
  return out;
}

test('local db: seeds a missing file, keeps a corrupt one', async () => {
  assert.ok((await db.listMembers({})).total > 0);
  await fs.writeFile(dbFile, '{ broken');
  await assert.rejects(db.listMembers({}));
  assert.equal(await fs.readFile(dbFile, 'utf8'), '{ broken');
});

test('login: locks after 5 failures', async () => {
  const login = (password: string, ip: string) =>
    call(auth, { method: 'POST', query: { action: 'login' }, headers: {}, socket: { remoteAddress: ip }, body: { password } });
  for (let i = 0; i < 5; i++) assert.equal((await login('wrong', 'a')).code, 401);
  assert.equal((await login('right', 'a')).code, 429);
  assert.equal((await login('right', 'b')).code, 200);
});

test('cleanup: deletes only old, unreferenced files', () => {
  const now = Date.now();
  const old = new Date(now - 48 * 3600_000);
  const blobs = [
    { url: 'https://x/used.png', uploadedAt: old },
    { url: 'https://x/unused.png', uploadedAt: old },
    { url: 'https://x/new.png', uploadedAt: new Date(now) },
  ];
  assert.deepEqual(selectOrphanUrls(blobs, '"![a](https://x/used.png)"', now), ['https://x/unused.png']);
});

test('cleanup: needs the cron secret and a database', async () => {
  const run = (authorization?: string) => call(upload, { method: 'GET', headers: { authorization } });
  assert.equal((await run('Bearer undefined')).code, 401);
  process.env.CRON_SECRET = 's';
  assert.equal((await run('Bearer wrong')).code, 401);
  process.env.BLOB_READ_WRITE_TOKEN = 't';
  assert.equal((await run('Bearer s')).code, 503);
  delete process.env.BLOB_READ_WRITE_TOKEN;
});

test('render: CDN caches real content, not the fallback', async () => {
  const render = (await import('../api/render')).default;
  const cacheControl = async () => {
    let value = '';
    const res = {
      setHeader(name: string, v: string) { if (name === 'Cache-Control') value = v; },
      status() { return res; },
      send() { return res; },
    };
    await render(
      { method: 'GET', headers: {}, query: { path: '/' } } as unknown as VercelRequest,
      res as unknown as VercelResponse
    );
    return value;
  };
  await fs.rm(dbFile, { force: true });
  assert.match(await cacheControl(), /s-maxage=60/);
  await fs.writeFile(dbFile, '{ broken');
  assert.equal(await cacheControl(), 'no-store');
});

test('upload: extension follows content type', async () => {
  const cookies = { lst_admin_session: await signAdminToken() };
  const res = await call(upload, {
    method: 'POST',
    cookies,
    body: { filename: 'evil.html', contentType: 'image/png', dataBase64: 'aGk=' },
  });
  assert.equal(res.code, 200);
  assert.match(res.body.url, /-evil\.png$/);
});
