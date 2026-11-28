import { neon } from '@neondatabase/serverless';
import { Pool } from 'pg';
import fs from 'node:fs/promises';
import path from 'node:path';
import { DEFAULT_MEMBERS, DEFAULT_SITE_CONTENT } from '../../src/data/defaultContent';
import type { Member, MemberPayload, MemberStatus, PaginatedMembers, SiteContent } from '../../src/types/content';

interface LocalDbShape {
  siteContent: SiteContent;
  members: Member[];
  nextId: number;
}

type SqlTag = (strings: TemplateStringsArray, ...values: unknown[]) => Promise<Record<string, unknown>[]>;

const LOCAL_DB_PATH = process.env.LOCAL_DB_PATH || path.resolve(process.cwd(), '.local-db.json');

let schemaReadyPromise: Promise<void> | null = null;
let pgPool: Pool | null = null;
let cachedSql: SqlTag | null = null;

function getSql(): SqlTag | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  if (cachedSql) return cachedSql;

  if (process.env.VERCEL || url.includes('neon.tech')) {
    const neonSql = neon(url);
    cachedSql = (strings, ...values) =>
      neonSql(strings, ...values) as unknown as Promise<Record<string, unknown>[]>;
    return cachedSql;
  }

  pgPool = new Pool({ connectionString: url });
  cachedSql = async (strings: TemplateStringsArray, ...values: unknown[]) => {
    const text = strings.reduce(
      (acc, str, idx) => acc + str + (idx < values.length ? `$${idx + 1}` : ''),
      ''
    );
    const result = await pgPool!.query(text, values);
    return result.rows as Record<string, unknown>[];
  };
  return cachedSql;
}

export async function closeDatabase(): Promise<void> {
  if (pgPool) {
    await pgPool.end();
    pgPool = null;
    cachedSql = null;
  }
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export function getDatabaseMode(): string {
  const url = process.env.DATABASE_URL;
  if (!url) return 'local-json';
  return process.env.VERCEL || url.includes('neon.tech') ? 'neon' : 'postgres';
}

async function readLocalDb(): Promise<LocalDbShape> {
  try {
    const raw = await fs.readFile(LOCAL_DB_PATH, 'utf8');
    return JSON.parse(raw) as LocalDbShape;
  } catch {
    const initial: LocalDbShape = {
      siteContent: structuredClone(DEFAULT_SITE_CONTENT),
      members: structuredClone(DEFAULT_MEMBERS),
      nextId: DEFAULT_MEMBERS.reduce((max, m) => Math.max(max, m.id), 0) + 1,
    };
    await writeLocalDb(initial);
    return initial;
  }
}

async function writeLocalDb(data: LocalDbShape): Promise<void> {
  await fs.mkdir(path.dirname(LOCAL_DB_PATH), { recursive: true });
  await fs.writeFile(LOCAL_DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

export async function ensureSchemaAndSeed(): Promise<void> {
  const sql = getSql();
  if (!sql) return;

  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS site_settings (
          key TEXT PRIMARY KEY,
          data JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS members (
          id SERIAL PRIMARY KEY,
          ic_name TEXT NOT NULL,
          avatar_url TEXT NOT NULL,
          division TEXT NOT NULL,
          rank TEXT NOT NULL,
          bio TEXT NOT NULL DEFAULT '',
          is_high_command BOOLEAN NOT NULL DEFAULT FALSE,
          display_order INTEGER NOT NULL DEFAULT 100,
          status TEXT NOT NULL DEFAULT 'Active',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `;

      const existingSettings = await sql`SELECT key FROM site_settings WHERE key = 'main' LIMIT 1`;
      if (existingSettings.length === 0) {
        await sql`
          INSERT INTO site_settings (key, data)
          VALUES ('main', ${JSON.stringify(DEFAULT_SITE_CONTENT)}::jsonb)
          ON CONFLICT (key) DO NOTHING
        `;
      }

      const countRes = await sql`SELECT COUNT(*)::int AS count FROM members`;
      const memberCount = Number(countRes[0]?.count ?? 0);
      if (memberCount === 0) {
        for (const m of DEFAULT_MEMBERS) {
          await sql`
            INSERT INTO members (ic_name, avatar_url, division, rank, bio, is_high_command, display_order, status)
            VALUES (${m.ic_name}, ${m.avatar_url}, ${m.division}, ${m.rank}, ${m.bio}, ${m.is_high_command}, ${m.display_order}, ${m.status})
          `;
        }
      }
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }

  return schemaReadyPromise;
}

function deepMergeContent(base: SiteContent, incoming: Partial<SiteContent>): SiteContent {
  return {
    brand: { ...base.brand, ...(incoming.brand ?? {}) },
    hero: { ...base.hero, ...(incoming.hero ?? {}) },
    identity: {
      ...base.identity,
      ...(incoming.identity ?? {}),
      stats: Array.isArray(incoming.identity?.stats) ? incoming.identity.stats : base.identity.stats,
    },
    story: {
      ...base.story,
      ...(incoming.story ?? {}),
      chapter1: {
        ...base.story.chapter1,
        ...(incoming.story?.chapter1 ?? {}),
        paragraphs: Array.isArray(incoming.story?.chapter1?.paragraphs)
          ? incoming.story.chapter1.paragraphs
          : base.story.chapter1.paragraphs,
      },
      chapter2: {
        ...base.story.chapter2,
        ...(incoming.story?.chapter2 ?? {}),
        paragraphs: Array.isArray(incoming.story?.chapter2?.paragraphs)
          ? incoming.story.chapter2.paragraphs
          : base.story.chapter2.paragraphs,
      },
      chapter3: {
        ...base.story.chapter3,
        ...(incoming.story?.chapter3 ?? {}),
        paragraphs: Array.isArray(incoming.story?.chapter3?.paragraphs)
          ? incoming.story.chapter3.paragraphs
          : base.story.chapter3.paragraphs,
      },
    },
    command: { ...base.command, ...(incoming.command ?? {}) },
    territory: { ...base.territory, ...(incoming.territory ?? {}) },
    recruitment: { ...base.recruitment, ...(incoming.recruitment ?? {}) },
    joinModal: {
      ...base.joinModal,
      ...(incoming.joinModal ?? {}),
      requirements: Array.isArray(incoming.joinModal?.requirements)
        ? incoming.joinModal.requirements
        : base.joinModal.requirements,
    },
    footer: { ...base.footer, ...(incoming.footer ?? {}) },
  };
}

export async function getSiteContent(): Promise<SiteContent> {
  const sql = getSql();
  if (!sql) {
    const db = await readLocalDb();
    return deepMergeContent(DEFAULT_SITE_CONTENT, db.siteContent);
  }

  await ensureSchemaAndSeed();
  const rows = await sql`SELECT data FROM site_settings WHERE key = 'main' LIMIT 1`;
  const data = (rows[0]?.data ?? {}) as Partial<SiteContent>;
  return deepMergeContent(DEFAULT_SITE_CONTENT, data);
}

export async function updateSiteContent(payload: Partial<SiteContent>): Promise<SiteContent> {
  const current = await getSiteContent();
  const merged = deepMergeContent(current, payload);

  const sql = getSql();
  if (!sql) {
    const db = await readLocalDb();
    db.siteContent = merged;
    await writeLocalDb(db);
    return merged;
  }

  await ensureSchemaAndSeed();
  await sql`
    INSERT INTO site_settings (key, data, updated_at)
    VALUES ('main', ${JSON.stringify(merged)}::jsonb, NOW())
    ON CONFLICT (key) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()
  `;
  return merged;
}

export interface MemberQuery {
  search?: string;
  division?: string;
  status?: string;
  highCommand?: boolean;
  page?: number;
  limit?: number;
}

function normalizeMemberRow(row: Record<string, unknown>): Member {
  return {
    id: Number(row.id),
    ic_name: String(row.ic_name ?? ''),
    avatar_url: String(row.avatar_url ?? ''),
    division: String(row.division ?? ''),
    rank: String(row.rank ?? ''),
    bio: String(row.bio ?? ''),
    is_high_command: Boolean(row.is_high_command),
    display_order: Number(row.display_order ?? 100),
    status: (row.status as MemberStatus) || 'Active',
    created_at: row.created_at ? String(row.created_at) : undefined,
    updated_at: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export async function listMembers(query: MemberQuery): Promise<PaginatedMembers> {
  const search = (query.search ?? '').trim().toLowerCase();
  const division = (query.division ?? '').trim();
  const status = (query.status ?? '').trim();
  const highCommand = query.highCommand;
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 12));

  const sql = getSql();
  if (!sql) {
    const db = await readLocalDb();
    const sorted = [...db.members].sort((a, b) => a.display_order - b.display_order || a.id - b.id);
    const divisions = Array.from(new Set(sorted.map((m) => m.division).filter(Boolean))).sort();

    const filtered = sorted.filter((m) => {
      if (highCommand !== undefined && m.is_high_command !== highCommand) return false;
      if (division && division !== 'ALL' && m.division !== division) return false;
      if (status && status !== 'ALL' && m.status !== status) return false;
      if (search) {
        const hay = `${m.ic_name} ${m.rank} ${m.division} ${m.bio}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const offset = (safePage - 1) * limit;

    return {
      items: filtered.slice(offset, offset + limit),
      total,
      page: safePage,
      limit,
      totalPages,
      divisions,
    };
  }

  await ensureSchemaAndSeed();

  const allDivRows = await sql`SELECT DISTINCT division FROM members WHERE division <> '' ORDER BY division ASC`;
  const divisions = allDivRows.map((r) => String(r.division));

  const searchPattern = search ? `%${search}%` : '';
  const divisionFilter = division && division !== 'ALL' ? division : '';
  const statusFilter = status && status !== 'ALL' ? status : '';
  const hcFilter = highCommand === undefined ? null : highCommand;

  const countRows = await sql`
    SELECT COUNT(*)::int AS total
    FROM members
    WHERE (${hcFilter}::boolean IS NULL OR is_high_command = ${hcFilter})
      AND (${divisionFilter} = '' OR division = ${divisionFilter})
      AND (${statusFilter} = '' OR status = ${statusFilter})
      AND (
        ${searchPattern} = ''
        OR LOWER(ic_name) LIKE ${searchPattern}
        OR LOWER(rank) LIKE ${searchPattern}
        OR LOWER(division) LIKE ${searchPattern}
        OR LOWER(bio) LIKE ${searchPattern}
      )
  `;

  const total = Number(countRows[0]?.total ?? 0);
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const offset = (safePage - 1) * limit;

  const rows = await sql`
    SELECT id, ic_name, avatar_url, division, rank, bio, is_high_command, display_order, status, created_at, updated_at
    FROM members
    WHERE (${hcFilter}::boolean IS NULL OR is_high_command = ${hcFilter})
      AND (${divisionFilter} = '' OR division = ${divisionFilter})
      AND (${statusFilter} = '' OR status = ${statusFilter})
      AND (
        ${searchPattern} = ''
        OR LOWER(ic_name) LIKE ${searchPattern}
        OR LOWER(rank) LIKE ${searchPattern}
        OR LOWER(division) LIKE ${searchPattern}
        OR LOWER(bio) LIKE ${searchPattern}
      )
    ORDER BY display_order ASC, id ASC
    LIMIT ${limit} OFFSET ${offset}
  `;

  return {
    items: rows.map(normalizeMemberRow),
    total,
    page: safePage,
    limit,
    totalPages,
    divisions,
  };
}

export async function getMemberById(id: number): Promise<Member | null> {
  const sql = getSql();
  if (!sql) {
    const db = await readLocalDb();
    return db.members.find((m) => m.id === id) ?? null;
  }

  await ensureSchemaAndSeed();
  const rows = await sql`
    SELECT id, ic_name, avatar_url, division, rank, bio, is_high_command, display_order, status, created_at, updated_at
    FROM members WHERE id = ${id} LIMIT 1
  `;
  return rows[0] ? normalizeMemberRow(rows[0]) : null;
}

export async function createMember(payload: MemberPayload): Promise<Member> {
  const sql = getSql();
  if (!sql) {
    const db = await readLocalDb();
    const now = new Date().toISOString();
    const created: Member = {
      id: db.nextId++,
      ic_name: payload.ic_name,
      avatar_url: payload.avatar_url,
      division: payload.division,
      rank: payload.rank,
      bio: payload.bio,
      is_high_command: payload.is_high_command,
      display_order: payload.display_order,
      status: payload.status,
      created_at: now,
      updated_at: now,
    };
    db.members.push(created);
    await writeLocalDb(db);
    return created;
  }

  await ensureSchemaAndSeed();
  const rows = await sql`
    INSERT INTO members (ic_name, avatar_url, division, rank, bio, is_high_command, display_order, status)
    VALUES (
      ${payload.ic_name},
      ${payload.avatar_url},
      ${payload.division},
      ${payload.rank},
      ${payload.bio},
      ${payload.is_high_command},
      ${payload.display_order},
      ${payload.status}
    )
    RETURNING id, ic_name, avatar_url, division, rank, bio, is_high_command, display_order, status, created_at, updated_at
  `;
  return normalizeMemberRow(rows[0]);
}

export async function updateMember(id: number, payload: MemberPayload): Promise<Member | null> {
  const sql = getSql();
  if (!sql) {
    const db = await readLocalDb();
    const idx = db.members.findIndex((m) => m.id === id);
    if (idx === -1) return null;
    const updated: Member = {
      ...db.members[idx],
      ...payload,
      id,
      updated_at: new Date().toISOString(),
    };
    db.members[idx] = updated;
    await writeLocalDb(db);
    return updated;
  }

  await ensureSchemaAndSeed();
  const rows = await sql`
    UPDATE members
    SET
      ic_name = ${payload.ic_name},
      avatar_url = ${payload.avatar_url},
      division = ${payload.division},
      rank = ${payload.rank},
      bio = ${payload.bio},
      is_high_command = ${payload.is_high_command},
      display_order = ${payload.display_order},
      status = ${payload.status},
      updated_at = NOW()
    WHERE id = ${id}
    RETURNING id, ic_name, avatar_url, division, rank, bio, is_high_command, display_order, status, created_at, updated_at
  `;
  return rows[0] ? normalizeMemberRow(rows[0]) : null;
}

export async function deleteMember(id: number): Promise<Member | null> {
  const sql = getSql();
  if (!sql) {
    const db = await readLocalDb();
    const idx = db.members.findIndex((m) => m.id === id);
    if (idx === -1) return null;
    const [removed] = db.members.splice(idx, 1);
    await writeLocalDb(db);
    return removed;
  }

  await ensureSchemaAndSeed();
  const rows = await sql`
    DELETE FROM members
    WHERE id = ${id}
    RETURNING id, ic_name, avatar_url, division, rank, bio, is_high_command, display_order, status, created_at, updated_at
  `;
  return rows[0] ? normalizeMemberRow(rows[0]) : null;
}
