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

test('gallery: admin only, and a shared image survives until nothing uses it', async () => {
  await fs.rm(dbFile, { force: true });
  const gallery = (await import('../api/gallery')).default;
  const cookies = { lst_admin_session: await signAdminToken() };
  const file = path.join(dir, 'shared.png');
  await fs.writeFile(file, 'x');
  const body = { title: 'a', image_url: '/uploads/shared.png', category: 'Event', taken_at: '2026-01-02' };
  const send = (method: string, query: object, auth = true) =>
    call(gallery, { method, query, body, cookies: auth ? cookies : {} });

  assert.equal((await send('POST', {}, false)).code, 401);
  assert.equal((await send('POST', {})).code, 201);
  assert.equal((await send('POST', {})).code, 201);
  assert.ok((await db.readReferences()).includes('/uploads/shared.png'));

  assert.equal((await send('DELETE', { id: '1' })).code, 200);
  await fs.access(file);
  assert.equal((await send('DELETE', { id: '2' })).code, 200);
  await assert.rejects(fs.access(file));
});

test('chatlog: typed commands and pasted SA-MP lines', async () => {
  const { parseChatlog } = await import('../src/utils/chatlog');
  const log = '[21:04:11] * Carlos opens the door.\n* The door is locked. (( Carlos ))\n/do Sunyi.\n(( afk ))\n\nCarlos says: hola';
  assert.deepEqual(parseChatlog(log).map((l) => l.kind), ['me', 'do', 'do', 'ooc', 'say']);
  assert.equal(parseChatlog('/me lari')[0].text, '* lari');
});

test('ssrp: save, preview meta, and image cleanup', async () => {
  await fs.rm(dbFile, { force: true });
  const gallery = (await import('../api/gallery')).default;
  const { storyPageMeta } = await import('../api/_lib/stories');
  const cookies = { lst_admin_session: await signAdminToken() };
  const file = path.join(dir, 'panel.png');
  await fs.writeFile(file, 'x');
  const panels = [{ image_url: '/uploads/panel.png', text: 'halo' }];
  const send = (method: string, query: object, body: object = {}, auth = true) =>
    call(gallery, { method, query: { type: 'ssrp', ...query }, body, cookies: auth ? cookies : {} });

  assert.equal((await send('POST', {}, { title: 't', panels }, false)).code, 401);
  assert.equal((await send('POST', {}, { title: 't', panels: [] })).code, 400);
  assert.equal((await send('POST', {}, { title: 't', panels })).code, 201);
  assert.equal((await storyPageMeta('/ssrp/1'))?.image, '/uploads/panel.png');
  assert.ok((await db.readReferences()).includes('/uploads/panel.png'));
  assert.equal((await send('PUT', { id: '1' }, { title: 't2', narrative: '**pembuka**', panels })).code, 200);
  assert.equal((await db.getStory(1))?.narrative, '**pembuka**');
  await fs.access(file);
  assert.equal((await send('DELETE', { id: '1' })).code, 200);
  await assert.rejects(fs.access(file));
});

test('validate: ids and calendar days', async () => {
  const { parseId, isValidDate } = await import('../api/_lib/validate');
  assert.equal(parseId('7'), 7);
  assert.equal(parseId('99999999999'), null);
  assert.equal(parseId('1.5'), null);
  assert.ok(isValidDate('2028-02-29'));
  assert.ok(!isValidDate('2026-02-31'));
});

test('content: the removed default logo maps to the new one', async () => {
  await fs.rm(dbFile, { force: true });
  await db.updateSiteContent({ brand: { logoUrl: '/images/logo-lst.webp' } as never });
  assert.equal((await db.getSiteContent()).brand.logoUrl, '/images/emblem.webp');
});

test('thumbnail: only blob images go through the optimizer', async () => {
  const { thumbUrl } = await import('../src/utils/thumb');
  assert.match(thumbUrl('https://s.public.blob.vercel-storage.com/a.webp'), /^\/_vercel\/image\?url=https%3A/);
  assert.equal(thumbUrl('/uploads/a.webp'), '/uploads/a.webp');
});

test('recruitment: public apply, admin review, and private webhook masking', async () => {
  await fs.rm(dbFile, { force: true });
  const recruitment = (await import('../api/recruitment')).default;
  const contentApi = (await import('../api/content')).default;
  const cookies = { lst_admin_session: await signAdminToken() };

  // Save a webhook URL as admin and verify public GET masks it
  const saveRes = await call(contentApi, {
    method: 'PUT',
    cookies,
    body: { joinModal: { discordWebhookUrl: 'https://discord.com/api/webhooks/123/secret' } },
  });
  assert.equal(saveRes.code, 200);
  const publicGet = await call(contentApi, { method: 'GET', query: {} });
  assert.equal(publicGet.code, 200);
  const publicJoin = (publicGet.body as unknown as { joinModal: { discordWebhookUrl?: string } }).joinModal;
  assert.equal(publicJoin.discordWebhookUrl, '');

  // Public application works without admin cookie
  const bad = await call(recruitment, { method: 'POST', body: { ic_name: 'A', discord_tag: 'x', reason: '' } });
  assert.equal(bad.code, 400);
  const created = await call(recruitment, {
    method: 'POST',
    body: { ic_name: 'Mateo Tes', ooc_age: 22, discord_tag: 'mateo#001', active_hours: 'Malam', rp_experience: '2 tahun', reason: 'Ingin RP serius' },
  });
  assert.equal(created.code, 201);

  // Admin list/update/delete requires auth
  assert.equal((await call(recruitment, { method: 'GET' })).code, 401);
  const listed = await call(recruitment, { method: 'GET', cookies });
  assert.equal(listed.code, 200);
  assert.equal((listed.body as unknown as { items: unknown[] }).items.length, 1);

  const patched = await call(recruitment, {
    method: 'PATCH',
    query: { id: '1' },
    cookies,
    body: { status: 'accepted', admin_notes: 'Lolos interview' },
  });
  assert.equal(patched.code, 200);
  assert.equal((patched.body as unknown as { status: string }).status, 'accepted');

  assert.equal((await call(recruitment, { method: 'DELETE', query: { id: '1' }, cookies })).code, 200);

  // Spam protection: honeypot, then 3 submissions per address
  const apply = (ip: string, extra: object = {}) =>
    call(recruitment, {
      method: 'POST',
      socket: { remoteAddress: ip },
      body: { ic_name: 'Spam', discord_tag: 'spam', reason: 'x', ...extra },
    });
  assert.equal((await apply('bot', { hp_check: 'http://spam' })).code, 400);
  for (let i = 0; i < 3; i++) assert.equal((await apply('c')).code, 201);
  assert.equal((await apply('c')).code, 429);
  assert.equal((await apply('d')).code, 201);
});

test('store: a masked bootstrap never replaces content the admin loaded', async () => {
  const { createPinia, setActivePinia } = await import('pinia');
  const { api } = await import('../src/services/api');
  const { useSiteStore } = await import('../src/stores/siteStore');
  const { DEFAULT_SITE_CONTENT } = await import('../src/data/defaultContent');
  const withHook = (url: string) => ({
    ...DEFAULT_SITE_CONTENT,
    joinModal: { ...DEFAULT_SITE_CONTENT.joinModal, discordWebhookUrl: url },
  });
  api.getContent = async () => withHook('secret');
  api.getBootstrap = async () => ({ content: withHook(''), highCommand: [] });
  setActivePinia(createPinia());
  const store = useSiteStore();
  await store.loadFreshContent();
  await store.fetchHomeData(true);
  assert.equal(store.content.joinModal.discordWebhookUrl, 'secret');
});

test('backup & restore: exports complete snapshot and restores state', async () => {
  await fs.rm(dbFile, { force: true });
  const contentApi = (await import('../api/content')).default;
  const cookies = { lst_admin_session: await signAdminToken() };

  // Customize theme and create a member
  await db.updateSiteContent({ theme: { gold: '#4ABA8A' } as never });
  await db.createMember({
    ic_name: 'Backup Test',
    avatar_url: 'https://example.com/a.jpg',
    division: 'Security',
    rank: 'Soldado',
    bio: 'bio',
    is_high_command: false,
    display_order: 50,
    status: 'Active',
  });

  // Unauthenticated backup denied
  assert.equal((await call(contentApi, { method: 'GET', query: { action: 'backup' } })).code, 401);

  const backupRes = await call(contentApi, { method: 'GET', query: { action: 'backup' }, cookies });
  assert.equal(backupRes.code, 200);
  const snapshot = backupRes.body as unknown as { schemaVersion: number; data: { siteContent: { theme: { gold: string } }; members: { ic_name: string }[] } };
  assert.equal(snapshot.schemaVersion, 1);
  assert.equal(snapshot.data.siteContent.theme.gold, '#4ABA8A');
  assert.ok(snapshot.data.members.some((m) => m.ic_name === 'Backup Test'));

  // Wipe/reset db file and restore from snapshot
  await fs.rm(dbFile, { force: true });
  assert.equal((await db.getSiteContent()).theme.gold, '#DA4E4E');

  const restoreRes = await call(contentApi, {
    method: 'POST',
    query: { action: 'restore' },
    cookies,
    body: { backup: snapshot, mode: 'full' },
  });
  assert.equal(restoreRes.code, 200);
  assert.equal((await db.getSiteContent()).theme.gold, '#4ABA8A');
  const membersAfter = await db.listMembers({ limit: 50, page: 1 });
  assert.ok(membersAfter.items.some((m) => m.ic_name === 'Backup Test'));

  // A file missing a table must not empty it
  const partial = { schemaVersion: 1, data: { siteContent: snapshot.data.siteContent } };
  const refused = await call(contentApi, { method: 'POST', query: { action: 'restore' }, cookies, body: { backup: partial } });
  assert.equal(refused.code, 400);
  assert.equal((await db.listMembers({ limit: 50, page: 1 })).total, membersAfter.total);
});
