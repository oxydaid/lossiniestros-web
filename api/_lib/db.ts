import { neon } from '@neondatabase/serverless';
import { Pool } from 'pg';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { DEFAULT_DIVISIONS, DEFAULT_MEMBERS, DEFAULT_RANKS, DEFAULT_SITE_CONTENT } from './defaults.js';
import type {
  DatabaseBackupFile,
  DivisionItem,
  GalleryItem,
  GalleryPayload,
  PaginatedGallery,
  RecruitmentApplication,
  RecruitmentPayload,
  RecruitmentStatus,
  Story,
  StoryPayload,
  StorySummary,
  Member,
  MemberPayload,
  MemberStatus,
  PaginatedMembers,
  RankItem,
  SiteContent,
} from '../../src/types/content.js';

interface LocalDbShape {
  siteContent: SiteContent;
  members: Member[];
  divisions?: DivisionItem[];
  ranks?: RankItem[];
  gallery?: GalleryItem[];
  nextGalleryId?: number;
  stories?: Story[];
  nextStoryId?: number;
  applications?: RecruitmentApplication[];
  nextApplicationId?: number;
  nextId: number;
  nextDivisionId?: number;
  nextRankId?: number;
}

type SqlTag = (strings: TemplateStringsArray, ...values: unknown[]) => Promise<Record<string, unknown>[]>;

const LOCAL_DB_PATH = process.env.LOCAL_DB_PATH || path.resolve(process.cwd(), '.local-db.json');

let schemaReadyPromise: Promise<void> | null = null;
let pgPool: Pool | null = null;
let neonClient: ReturnType<typeof neon> | null = null;
let cachedSql: SqlTag | null = null;

function getSql(): SqlTag | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  if (cachedSql) return cachedSql;

  if (process.env.VERCEL || url.includes('neon.tech')) {
    neonClient = neon(url);
    cachedSql = (strings, ...values) =>
      neonClient!(strings, ...values) as unknown as Promise<Record<string, unknown>[]>;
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
  }
  neonClient = null;
  cachedSql = null;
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
    const parsed = JSON.parse(raw) as LocalDbShape;
    let dirty = false;
    if (!Array.isArray(parsed.divisions)) {
      parsed.divisions = structuredClone(DEFAULT_DIVISIONS);
      parsed.nextDivisionId = DEFAULT_DIVISIONS.length + 1;
      dirty = true;
    }
    if (!Array.isArray(parsed.ranks)) {
      parsed.ranks = structuredClone(DEFAULT_RANKS);
      parsed.nextRankId = DEFAULT_RANKS.length + 1;
      dirty = true;
    }
    if (dirty) await writeLocalDb(parsed);
    return parsed;
  } catch (err) {
    // Only a missing file means "seed it"; a corrupt one must not be overwritten.
    if ((err as NodeJS.ErrnoException).code !== 'ENOENT') throw err;
    const initial: LocalDbShape = {
      siteContent: structuredClone(DEFAULT_SITE_CONTENT),
      members: structuredClone(DEFAULT_MEMBERS),
      divisions: structuredClone(DEFAULT_DIVISIONS),
      ranks: structuredClone(DEFAULT_RANKS),
      nextId: DEFAULT_MEMBERS.reduce((max, m) => Math.max(max, m.id), 0) + 1,
      nextDivisionId: DEFAULT_DIVISIONS.length + 1,
      nextRankId: DEFAULT_RANKS.length + 1,
    };
    await writeLocalDb(initial);
    return initial;
  }
}

async function writeLocalDb(data: LocalDbShape): Promise<void> {
  await fs.mkdir(path.dirname(LOCAL_DB_PATH), { recursive: true });
  // shortcut: atomic rename, no write lock; use DATABASE_URL if several admins edit at once.
  const tmp = `${LOCAL_DB_PATH}.${crypto.randomUUID()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), 'utf8');
  await fs.rename(tmp, LOCAL_DB_PATH);
}

async function createGalleryTable(sql: SqlTag): Promise<void> {
  await sql`
    CREATE TABLE IF NOT EXISTS gallery (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      image_url TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT '',
      taken_at TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `;
}

async function createStoriesTable(sql: SqlTag): Promise<void> {
  await sql`
    CREATE TABLE IF NOT EXISTS stories (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      story_date TEXT NOT NULL DEFAULT '',
      participants TEXT NOT NULL DEFAULT '',
      panels JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `;
  // Tables created before this column existed.
  await sql`ALTER TABLE stories ADD COLUMN IF NOT EXISTS narrative TEXT NOT NULL DEFAULT ''`;
}

async function createRecruitmentTable(sql: SqlTag): Promise<void> {
  await sql`
    CREATE TABLE IF NOT EXISTS recruitment_applications (
      id SERIAL PRIMARY KEY,
      ic_name TEXT NOT NULL,
      ooc_age INTEGER,
      discord_tag TEXT NOT NULL,
      active_hours TEXT NOT NULL DEFAULT '',
      rp_experience TEXT NOT NULL DEFAULT '',
      reason TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending',
      admin_notes TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `;
  await sql`CREATE INDEX IF NOT EXISTS idx_recruitment_status ON recruitment_applications (status, id DESC);`;
}

export async function ensureSchemaAndSeed(): Promise<void> {
  const sql = getSql();
  if (!sql) return;

  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      // Fast 1-query check when database is already initialized
      const check = await sql`
        SELECT
          to_regclass('public.site_settings') AS s,
          to_regclass('public.members') AS m,
          to_regclass('public.divisions') AS d,
          to_regclass('public.ranks') AS r,
          to_regclass('public.gallery') AS g,
          to_regclass('public.stories') AS st,
          to_regclass('public.recruitment_applications') AS ra,
          EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_schema = 'public' AND table_name = 'stories' AND column_name = 'narrative'
          ) AS sn
      `;
      const row = check[0];
      if (row?.s && row?.m && row?.d && row?.r) {
        // Only add newer tables here: re-seeding would restore rows the admin deleted.
        if (!row.g) await createGalleryTable(sql);
        if (!row.sn) await createStoriesTable(sql);
        if (!row.ra) await createRecruitmentTable(sql);
        return;
      }

      await createGalleryTable(sql);
      await createStoriesTable(sql);
      await createRecruitmentTable(sql);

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

      await sql`CREATE INDEX IF NOT EXISTS idx_members_order ON members (display_order ASC, id ASC);`;
      await sql`CREATE INDEX IF NOT EXISTS idx_members_hc ON members (display_order ASC, id ASC) WHERE is_high_command = TRUE;`;
      await sql`CREATE INDEX IF NOT EXISTS idx_members_div_status ON members (division, status);`;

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

      await sql`
        CREATE TABLE IF NOT EXISTS divisions (
          id SERIAL PRIMARY KEY,
          name TEXT NOT NULL UNIQUE,
          description TEXT NOT NULL DEFAULT '',
          display_order INTEGER NOT NULL DEFAULT 100,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS ranks (
          id SERIAL PRIMARY KEY,
          name TEXT NOT NULL UNIQUE,
          hierarchy_level INTEGER NOT NULL DEFAULT 100,
          description TEXT NOT NULL DEFAULT '',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `;

      const divCountRes = await sql`SELECT COUNT(*)::int AS count FROM divisions`;
      if (Number(divCountRes[0]?.count ?? 0) === 0) {
        for (const d of DEFAULT_DIVISIONS) {
          await sql`
            INSERT INTO divisions (name, description, display_order)
            VALUES (${d.name}, ${d.description}, ${d.display_order})
            ON CONFLICT (name) DO NOTHING
          `;
        }
      }

      const rankCountRes = await sql`SELECT COUNT(*)::int AS count FROM ranks`;
      if (Number(rankCountRes[0]?.count ?? 0) === 0) {
        for (const r of DEFAULT_RANKS) {
          await sql`
            INSERT INTO ranks (name, hierarchy_level, description)
            VALUES (${r.name}, ${r.hierarchy_level}, ${r.description})
            ON CONFLICT (name) DO NOTHING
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
    theme: { ...base.theme, ...(incoming.theme ?? {}) },
    brand: {
      ...base.brand,
      ...(incoming.brand ?? {}),
      // The old default logo file no longer ships; stored content may still point at it.
      ...(incoming.brand?.logoUrl === '/images/logo-lst.webp' ? { logoUrl: base.brand.logoUrl } : {}),
    },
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
    territory: {
      ...base.territory,
      ...(incoming.territory ?? {}),
      zones: Array.isArray(incoming.territory?.zones) ? incoming.territory.zones : base.territory.zones,
    },
    recruitment: { ...base.recruitment, ...(incoming.recruitment ?? {}) },
    joinModal: {
      ...base.joinModal,
      ...(incoming.joinModal ?? {}),
      requirements: Array.isArray(incoming.joinModal?.requirements)
        ? incoming.joinModal.requirements
        : base.joinModal.requirements,
      discordWebhookUrl:
        typeof incoming.joinModal?.discordWebhookUrl === 'string'
          ? incoming.joinModal.discordWebhookUrl
          : base.joinModal.discordWebhookUrl ?? '',
    },
    rules: {
      ...base.rules,
      ...(incoming.rules ?? {}),
      groups: Array.isArray(incoming.rules?.groups)
        ? incoming.rules.groups.map((g) => ({
            title: String(g?.title ?? ''),
            tag: String(g?.tag ?? ''),
            items: Array.isArray(g?.items) ? g.items.map((item) => String(item ?? '')) : [],
          }))
        : base.rules.groups,
    },
    footer: { ...base.footer, ...(incoming.footer ?? {}) },
    seo: { ...base.seo, ...(incoming.seo ?? {}) },
  };
}

export function sanitizePublicSiteContent(content: SiteContent): SiteContent {
  return {
    ...content,
    joinModal: {
      ...content.joinModal,
      discordWebhookUrl: '',
    },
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

export async function updateSiteContent(
  payload: Partial<SiteContent>
): Promise<{ previous: SiteContent; updated: SiteContent }> {
  const previous = await getSiteContent();
  const updated = deepMergeContent(previous, payload);

  const sql = getSql();
  if (!sql) {
    const db = await readLocalDb();
    db.siteContent = updated;
    await writeLocalDb(db);
    return { previous, updated };
  }

  await sql`
    INSERT INTO site_settings (key, data, updated_at)
    VALUES ('main', ${JSON.stringify(updated)}::jsonb, NOW())
    ON CONFLICT (key) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()
  `;
  return { previous, updated };
}

export interface MemberQuery {
  search?: string;
  division?: string;
  status?: string;
  highCommand?: boolean;
  includeDivisions?: boolean;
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
  const includeDivisions = query.includeDivisions !== false && highCommand !== true;
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(200, Math.max(1, Number(query.limit) || 12));

  const sql = getSql();
  if (!sql) {
    const db = await readLocalDb();
    const sorted = [...db.members].sort((a, b) => a.display_order - b.display_order || a.id - b.id);
    const tableDivisions = includeDivisions
      ? [...(db.divisions ?? [])]
          .sort((a, b) => a.display_order - b.display_order || a.id - b.id)
          .map((d) => d.name)
      : [];
    const divisions = includeDivisions
      ? Array.from(new Set([...tableDivisions, ...sorted.map((m) => m.division).filter(Boolean)]))
      : [];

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

  const searchPattern = search ? `%${search}%` : '';
  const divisionFilter = division && division !== 'ALL' ? division : '';
  const statusFilter = status && status !== 'ALL' ? status : '';
  const hcFilter = highCommand === undefined ? null : highCommand;
  const offset = (page - 1) * limit;

  // Run window-counted member query (1 SQL query) + optional divisions query in parallel
  const [rows, divRows] = await Promise.all([
    sql`
      SELECT
        id, ic_name, avatar_url, division, rank, bio, is_high_command, display_order, status,
        COUNT(*) OVER()::int AS total_count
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
    `,
    includeDivisions
      ? sql`
          SELECT name FROM (
            SELECT name, display_order, 0 AS grp FROM divisions
            UNION
            SELECT DISTINCT division AS name, 9999 AS display_order, 1 AS grp FROM members WHERE division <> ''
          ) AS combined
          ORDER BY grp ASC, display_order ASC, name ASC
        `
      : Promise.resolve([]),
  ]);

  const divisions = includeDivisions
    ? Array.from(new Set(divRows.map((r) => String(r.name))))
    : [];

  let total = Number(rows[0]?.total_count ?? 0);
  let finalRows = rows;
  let safePage = page;

  // Handle requested page > totalPages gracefully
  if (rows.length === 0 && page > 1) {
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
    total = Number(countRows[0]?.total ?? 0);
    const totalPages = Math.max(1, Math.ceil(total / limit));
    safePage = totalPages;
    if (total > 0) {
      finalRows = await sql`
        SELECT id, ic_name, avatar_url, division, rank, bio, is_high_command, display_order, status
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
        LIMIT ${limit} OFFSET ${(safePage - 1) * limit}
      `;
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return {
    items: finalRows.map(normalizeMemberRow),
    total,
    page: Math.min(safePage, totalPages),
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

export async function listDivisions(): Promise<DivisionItem[]> {
  const sql = getSql();
  if (!sql) {
    const db = await readLocalDb();
    return [...(db.divisions ?? [])].sort((a, b) => a.display_order - b.display_order || a.id - b.id);
  }

  await ensureSchemaAndSeed();
  const rows = await sql`
    SELECT id, name, description, display_order
    FROM divisions
    ORDER BY display_order ASC, id ASC
  `;
  return rows.map((r) => ({
    id: Number(r.id),
    name: String(r.name),
    description: String(r.description ?? ''),
    display_order: Number(r.display_order ?? 100),
  }));
}

export async function createDivision(payload: Omit<DivisionItem, 'id'>): Promise<DivisionItem> {
  const sql = getSql();
  if (!sql) {
    const db = await readLocalDb();
    const list = db.divisions ?? [];
    if (list.some((d) => d.name.toLowerCase() === payload.name.toLowerCase())) {
      throw new Error('Nama divisi sudah ada.');
    }
    const created: DivisionItem = {
      id: (db.nextDivisionId = (db.nextDivisionId ?? list.length + 1) + 1) - 1,
      name: payload.name,
      description: payload.description,
      display_order: payload.display_order,
    };
    db.divisions = [...list, created];
    await writeLocalDb(db);
    return created;
  }

  await ensureSchemaAndSeed();
  const rows = await sql`
    INSERT INTO divisions (name, description, display_order)
    VALUES (${payload.name}, ${payload.description}, ${payload.display_order})
    RETURNING id, name, description, display_order
  `;
  const r = rows[0];
  return {
    id: Number(r.id),
    name: String(r.name),
    description: String(r.description ?? ''),
    display_order: Number(r.display_order ?? 100),
  };
}

export async function updateDivision(id: number, payload: Omit<DivisionItem, 'id'>): Promise<DivisionItem | null> {
  const sql = getSql();
  if (!sql) {
    const db = await readLocalDb();
    const list = db.divisions ?? [];
    const idx = list.findIndex((d) => d.id === id);
    if (idx === -1) return null;
    const oldName = list[idx].name;
    const updated: DivisionItem = { id, ...payload };
    list[idx] = updated;
    if (oldName !== payload.name) {
      db.members = db.members.map((m) => (m.division === oldName ? { ...m, division: payload.name } : m));
    }
    await writeLocalDb(db);
    return updated;
  }

  await ensureSchemaAndSeed();
  // One statement so the rename and the members update succeed or fail together.
  const rows = await sql`
    WITH prev AS (SELECT name FROM divisions WHERE id = ${id}),
    upd AS (
      UPDATE divisions SET name = ${payload.name}, description = ${payload.description}, display_order = ${payload.display_order}, updated_at = NOW()
      WHERE id = ${id}
      RETURNING id, name, description, display_order
    ),
    moved AS (
      UPDATE members SET division = ${payload.name}, updated_at = NOW()
      WHERE division = (SELECT name FROM prev) AND division <> ${payload.name} AND EXISTS (SELECT 1 FROM upd)
    )
    SELECT id, name, description, display_order FROM upd
  `;
  if (rows.length === 0) return null;
  const r = rows[0];
  return {
    id: Number(r.id),
    name: String(r.name),
    description: String(r.description ?? ''),
    display_order: Number(r.display_order ?? 100),
  };
}

export async function deleteDivision(id: number): Promise<boolean> {
  const sql = getSql();
  if (!sql) {
    const db = await readLocalDb();
    const list = db.divisions ?? [];
    const idx = list.findIndex((d) => d.id === id);
    if (idx === -1) return false;
    list.splice(idx, 1);
    db.divisions = list;
    await writeLocalDb(db);
    return true;
  }

  await ensureSchemaAndSeed();
  const rows = await sql`DELETE FROM divisions WHERE id = ${id} RETURNING id`;
  return rows.length > 0;
}

export async function listRanks(): Promise<RankItem[]> {
  const sql = getSql();
  if (!sql) {
    const db = await readLocalDb();
    return [...(db.ranks ?? [])].sort((a, b) => a.hierarchy_level - b.hierarchy_level || a.id - b.id);
  }

  await ensureSchemaAndSeed();
  const rows = await sql`
    SELECT id, name, hierarchy_level, description
    FROM ranks
    ORDER BY hierarchy_level ASC, id ASC
  `;
  return rows.map((r) => ({
    id: Number(r.id),
    name: String(r.name),
    hierarchy_level: Number(r.hierarchy_level ?? 100),
    description: String(r.description ?? ''),
  }));
}

export async function createRank(payload: Omit<RankItem, 'id'>): Promise<RankItem> {
  const sql = getSql();
  if (!sql) {
    const db = await readLocalDb();
    const list = db.ranks ?? [];
    if (list.some((r) => r.name.toLowerCase() === payload.name.toLowerCase())) {
      throw new Error('Nama jabatan sudah ada.');
    }
    const created: RankItem = {
      id: (db.nextRankId = (db.nextRankId ?? list.length + 1) + 1) - 1,
      name: payload.name,
      hierarchy_level: payload.hierarchy_level,
      description: payload.description,
    };
    db.ranks = [...list, created];
    await writeLocalDb(db);
    return created;
  }

  await ensureSchemaAndSeed();
  const rows = await sql`
    INSERT INTO ranks (name, hierarchy_level, description)
    VALUES (${payload.name}, ${payload.hierarchy_level}, ${payload.description})
    RETURNING id, name, hierarchy_level, description
  `;
  const r = rows[0];
  return {
    id: Number(r.id),
    name: String(r.name),
    hierarchy_level: Number(r.hierarchy_level ?? 100),
    description: String(r.description ?? ''),
  };
}

export async function updateRank(id: number, payload: Omit<RankItem, 'id'>): Promise<RankItem | null> {
  const sql = getSql();
  if (!sql) {
    const db = await readLocalDb();
    const list = db.ranks ?? [];
    const idx = list.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    const oldName = list[idx].name;
    const updated: RankItem = { id, ...payload };
    list[idx] = updated;
    if (oldName !== payload.name) {
      db.members = db.members.map((m) => (m.rank === oldName ? { ...m, rank: payload.name } : m));
    }
    await writeLocalDb(db);
    return updated;
  }

  await ensureSchemaAndSeed();
  // One statement so the rename and the members update succeed or fail together.
  const rows = await sql`
    WITH prev AS (SELECT name FROM ranks WHERE id = ${id}),
    upd AS (
      UPDATE ranks SET name = ${payload.name}, hierarchy_level = ${payload.hierarchy_level}, description = ${payload.description}, updated_at = NOW()
      WHERE id = ${id}
      RETURNING id, name, hierarchy_level, description
    ),
    moved AS (
      UPDATE members SET rank = ${payload.name}, updated_at = NOW()
      WHERE rank = (SELECT name FROM prev) AND rank <> ${payload.name} AND EXISTS (SELECT 1 FROM upd)
    )
    SELECT id, name, hierarchy_level, description FROM upd
  `;
  if (rows.length === 0) return null;
  const r = rows[0];
  return {
    id: Number(r.id),
    name: String(r.name),
    hierarchy_level: Number(r.hierarchy_level ?? 100),
    description: String(r.description ?? ''),
  };
}

export async function deleteRank(id: number): Promise<boolean> {
  const sql = getSql();
  if (!sql) {
    const db = await readLocalDb();
    const list = db.ranks ?? [];
    const idx = list.findIndex((r) => r.id === id);
    if (idx === -1) return false;
    list.splice(idx, 1);
    db.ranks = list;
    await writeLocalDb(db);
    return true;
  }

  await ensureSchemaAndSeed();
  const rows = await sql`DELETE FROM ranks WHERE id = ${id} RETURNING id`;
  return rows.length > 0;
}

function toGalleryItem(r: Record<string, unknown>): GalleryItem {
  return {
    id: Number(r.id),
    title: String(r.title ?? ''),
    image_url: String(r.image_url ?? ''),
    category: String(r.category ?? ''),
    taken_at: String(r.taken_at ?? ''),
  };
}

// Newest first; undated photos last.
async function readGallery(): Promise<GalleryItem[]> {
  const sql = getSql();
  if (!sql) {
    const db = await readLocalDb();
    return [...(db.gallery ?? [])].sort((a, b) => b.taken_at.localeCompare(a.taken_at) || b.id - a.id);
  }
  await ensureSchemaAndSeed();
  const rows = await sql`
    SELECT id, title, image_url, category, taken_at FROM gallery ORDER BY taken_at DESC, id DESC
  `;
  return rows.map(toGalleryItem);
}

// shortcut: filters and pages in memory; move to SQL if the gallery passes a few thousand photos.
export async function listGallery(query: {
  category?: string;
  page: number;
  limit: number;
}): Promise<PaginatedGallery> {
  const all = await readGallery();
  const filtered = query.category ? all.filter((g) => g.category === query.category) : all;
  const limit = Math.min(200, Math.max(1, query.limit));
  const totalPages = Math.max(1, Math.ceil(filtered.length / limit));
  const page = Math.min(totalPages, Math.max(1, query.page));
  return {
    items: filtered.slice((page - 1) * limit, page * limit),
    total: filtered.length,
    page,
    totalPages,
    categories: Array.from(new Set(all.map((g) => g.category).filter(Boolean))).sort(),
  };
}

export async function createGalleryItem(p: GalleryPayload): Promise<GalleryItem> {
  const sql = getSql();
  if (!sql) {
    const db = await readLocalDb();
    const item: GalleryItem = { id: db.nextGalleryId ?? 1, ...p };
    db.nextGalleryId = item.id + 1;
    db.gallery = [...(db.gallery ?? []), item];
    await writeLocalDb(db);
    return item;
  }
  await ensureSchemaAndSeed();
  const rows = await sql`
    INSERT INTO gallery (title, image_url, category, taken_at)
    VALUES (${p.title}, ${p.image_url}, ${p.category}, ${p.taken_at})
    RETURNING id, title, image_url, category, taken_at
  `;
  return toGalleryItem(rows[0]);
}

export async function updateGalleryItem(
  id: number,
  p: GalleryPayload
): Promise<{ item: GalleryItem; previousUrl: string } | null> {
  const sql = getSql();
  if (!sql) {
    const db = await readLocalDb();
    const list = db.gallery ?? [];
    const idx = list.findIndex((g) => g.id === id);
    if (idx === -1) return null;
    const previousUrl = list[idx].image_url;
    list[idx] = { id, ...p };
    await writeLocalDb(db);
    return { item: list[idx], previousUrl };
  }
  await ensureSchemaAndSeed();
  const prev = await sql`SELECT image_url FROM gallery WHERE id = ${id} LIMIT 1`;
  if (prev.length === 0) return null;
  const rows = await sql`
    UPDATE gallery
    SET title = ${p.title}, image_url = ${p.image_url}, category = ${p.category}, taken_at = ${p.taken_at}
    WHERE id = ${id}
    RETURNING id, title, image_url, category, taken_at
  `;
  return rows[0] ? { item: toGalleryItem(rows[0]), previousUrl: String(prev[0].image_url) } : null;
}

export async function deleteGalleryItem(id: number): Promise<GalleryItem | null> {
  const sql = getSql();
  if (!sql) {
    const db = await readLocalDb();
    const list = db.gallery ?? [];
    const idx = list.findIndex((g) => g.id === id);
    if (idx === -1) return null;
    const [removed] = list.splice(idx, 1);
    await writeLocalDb(db);
    return removed;
  }
  await ensureSchemaAndSeed();
  const rows = await sql`
    DELETE FROM gallery WHERE id = ${id} RETURNING id, title, image_url, category, taken_at
  `;
  return rows[0] ? toGalleryItem(rows[0]) : null;
}

// Every saved place an image URL can appear, as one string (includes images inside member bios).
export async function readReferences(): Promise<string> {
  const saved: unknown[] = [await getSiteContent(), await readGallery(), await readStories()];
  for (let page = 1, totalPages = 1; page <= totalPages; page++) {
    const res = await listMembers({ limit: 200, page, includeDivisions: false });
    saved.push(res.items);
    totalPages = res.totalPages;
  }
  return JSON.stringify(saved);
}

function toStory(r: Record<string, unknown>): Story {
  return {
    id: Number(r.id),
    title: String(r.title ?? ''),
    story_date: String(r.story_date ?? ''),
    participants: String(r.participants ?? ''),
    narrative: String(r.narrative ?? ''),
    panels: (r.panels ?? []) as Story['panels'],
  };
}

// Newest first; undated stories last.
async function readStories(): Promise<Story[]> {
  const sql = getSql();
  if (!sql) {
    const db = await readLocalDb();
    return [...(db.stories ?? [])].sort((a, b) => b.story_date.localeCompare(a.story_date) || b.id - a.id);
  }
  await ensureSchemaAndSeed();
  const rows = await sql`
    SELECT id, title, story_date, participants, narrative, panels FROM stories ORDER BY story_date DESC, id DESC
  `;
  return rows.map(toStory);
}

// shortcut: reads every panel to build the list; select only the cover in SQL past a few hundred stories.
export async function listStories(): Promise<StorySummary[]> {
  return (await readStories()).map(({ panels, narrative, ...story }) => ({
    ...story,
    cover_url: panels[0]?.image_url ?? '',
    panel_count: panels.length,
  }));
}

export async function getStory(id: number): Promise<Story | null> {
  const sql = getSql();
  if (!sql) {
    const db = await readLocalDb();
    return db.stories?.find((s) => s.id === id) ?? null;
  }
  await ensureSchemaAndSeed();
  const rows = await sql`
    SELECT id, title, story_date, participants, narrative, panels FROM stories WHERE id = ${id} LIMIT 1
  `;
  return rows[0] ? toStory(rows[0]) : null;
}

export async function createStory(p: StoryPayload): Promise<Story> {
  const sql = getSql();
  if (!sql) {
    const db = await readLocalDb();
    const story: Story = { id: db.nextStoryId ?? 1, ...p };
    db.nextStoryId = story.id + 1;
    db.stories = [...(db.stories ?? []), story];
    await writeLocalDb(db);
    return story;
  }
  await ensureSchemaAndSeed();
  const rows = await sql`
    INSERT INTO stories (title, story_date, participants, narrative, panels)
    VALUES (${p.title}, ${p.story_date}, ${p.participants}, ${p.narrative}, ${JSON.stringify(p.panels)}::jsonb)
    RETURNING id, title, story_date, participants, narrative, panels
  `;
  return toStory(rows[0]);
}

export async function updateStory(
  id: number,
  p: StoryPayload
): Promise<{ story: Story; previous: Story } | null> {
  const previous = await getStory(id);
  if (!previous) return null;
  const sql = getSql();
  if (!sql) {
    const db = await readLocalDb();
    const story: Story = { id, ...p };
    db.stories = (db.stories ?? []).map((s) => (s.id === id ? story : s));
    await writeLocalDb(db);
    return { story, previous };
  }
  const rows = await sql`
    UPDATE stories
    SET title = ${p.title}, story_date = ${p.story_date}, participants = ${p.participants}, narrative = ${p.narrative},
        panels = ${JSON.stringify(p.panels)}::jsonb
    WHERE id = ${id}
    RETURNING id, title, story_date, participants, narrative, panels
  `;
  return rows[0] ? { story: toStory(rows[0]), previous } : null;
}

export async function deleteStory(id: number): Promise<Story | null> {
  const sql = getSql();
  if (!sql) {
    const db = await readLocalDb();
    const removed = db.stories?.find((s) => s.id === id);
    if (!removed) return null;
    db.stories = db.stories!.filter((s) => s.id !== id);
    await writeLocalDb(db);
    return removed;
  }
  await ensureSchemaAndSeed();
  const rows = await sql`
    DELETE FROM stories WHERE id = ${id} RETURNING id, title, story_date, participants, narrative, panels
  `;
  return rows[0] ? toStory(rows[0]) : null;
}

function toApplication(r: Record<string, unknown>): RecruitmentApplication {
  return {
    id: Number(r.id),
    ic_name: String(r.ic_name ?? ''),
    ooc_age: r.ooc_age === null || r.ooc_age === undefined || r.ooc_age === '' ? null : Number(r.ooc_age),
    discord_tag: String(r.discord_tag ?? ''),
    active_hours: String(r.active_hours ?? ''),
    rp_experience: String(r.rp_experience ?? ''),
    reason: String(r.reason ?? ''),
    status: (['pending', 'interview', 'accepted', 'rejected'].includes(String(r.status))
      ? String(r.status)
      : 'pending') as RecruitmentStatus,
    admin_notes: String(r.admin_notes ?? ''),
    created_at: r.created_at ? String(r.created_at) : undefined,
    updated_at: r.updated_at ? String(r.updated_at) : undefined,
  };
}

export async function listApplications(status?: string): Promise<RecruitmentApplication[]> {
  const filter = (status ?? '').trim().toLowerCase();
  const sql = getSql();
  if (!sql) {
    const db = await readLocalDb();
    const list = [...(db.applications ?? [])].sort((a, b) => b.id - a.id);
    if (filter && filter !== 'all') {
      return list.filter((a) => a.status === filter);
    }
    return list;
  }
  await ensureSchemaAndSeed();
  const rows =
    filter && filter !== 'all'
      ? await sql`
          SELECT id, ic_name, ooc_age, discord_tag, active_hours, rp_experience, reason, status, admin_notes, created_at, updated_at
          FROM recruitment_applications
          WHERE status = ${filter}
          ORDER BY id DESC
        `
      : await sql`
          SELECT id, ic_name, ooc_age, discord_tag, active_hours, rp_experience, reason, status, admin_notes, created_at, updated_at
          FROM recruitment_applications
          ORDER BY id DESC
        `;
  return rows.map(toApplication);
}

export async function createApplication(p: RecruitmentPayload): Promise<RecruitmentApplication> {
  const sql = getSql();
  if (!sql) {
    const db = await readLocalDb();
    const now = new Date().toISOString();
    const item: RecruitmentApplication = {
      id: db.nextApplicationId ?? 1,
      ic_name: p.ic_name,
      ooc_age: p.ooc_age,
      discord_tag: p.discord_tag,
      active_hours: p.active_hours,
      rp_experience: p.rp_experience,
      reason: p.reason,
      status: 'pending',
      admin_notes: '',
      created_at: now,
      updated_at: now,
    };
    db.nextApplicationId = item.id + 1;
    db.applications = [...(db.applications ?? []), item];
    await writeLocalDb(db);
    return item;
  }
  await ensureSchemaAndSeed();
  const rows = await sql`
    INSERT INTO recruitment_applications (ic_name, ooc_age, discord_tag, active_hours, rp_experience, reason, status, admin_notes)
    VALUES (${p.ic_name}, ${p.ooc_age}, ${p.discord_tag}, ${p.active_hours}, ${p.rp_experience}, ${p.reason}, 'pending', '')
    RETURNING id, ic_name, ooc_age, discord_tag, active_hours, rp_experience, reason, status, admin_notes, created_at, updated_at
  `;
  return toApplication(rows[0]);
}

export async function updateApplication(
  id: number,
  patch: { status?: RecruitmentStatus; admin_notes?: string }
): Promise<RecruitmentApplication | null> {
  const sql = getSql();
  if (!sql) {
    const db = await readLocalDb();
    const list = db.applications ?? [];
    const idx = list.findIndex((a) => a.id === id);
    if (idx === -1) return null;
    const updated: RecruitmentApplication = {
      ...list[idx],
      ...(patch.status ? { status: patch.status } : {}),
      ...(patch.admin_notes !== undefined ? { admin_notes: patch.admin_notes } : {}),
      updated_at: new Date().toISOString(),
    };
    list[idx] = updated;
    await writeLocalDb(db);
    return updated;
  }
  await ensureSchemaAndSeed();
  const existing = await sql`
    SELECT id, status, admin_notes FROM recruitment_applications WHERE id = ${id} LIMIT 1
  `;
  if (existing.length === 0) return null;
  const nextStatus = patch.status ?? String(existing[0].status ?? 'pending');
  const nextNotes = patch.admin_notes !== undefined ? patch.admin_notes : String(existing[0].admin_notes ?? '');
  const rows = await sql`
    UPDATE recruitment_applications
    SET status = ${nextStatus}, admin_notes = ${nextNotes}, updated_at = NOW()
    WHERE id = ${id}
    RETURNING id, ic_name, ooc_age, discord_tag, active_hours, rp_experience, reason, status, admin_notes, created_at, updated_at
  `;
  return rows[0] ? toApplication(rows[0]) : null;
}

export async function deleteApplication(id: number): Promise<boolean> {
  const sql = getSql();
  if (!sql) {
    const db = await readLocalDb();
    const list = db.applications ?? [];
    const next = list.filter((a) => a.id !== id);
    if (next.length === list.length) return false;
    db.applications = next;
    await writeLocalDb(db);
    return true;
  }
  await ensureSchemaAndSeed();
  const rows = await sql`DELETE FROM recruitment_applications WHERE id = ${id} RETURNING id`;
  return rows.length > 0;
}

export async function exportDatabaseBackup(): Promise<DatabaseBackupFile> {
  const sql = getSql();
  if (!sql) {
    const db = await readLocalDb();
    const siteContent = deepMergeContent(DEFAULT_SITE_CONTENT, db.siteContent);
    return {
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      sourceBrand: siteContent.brand.name,
      data: {
        siteContent,
        divisions: [...(db.divisions ?? [])].sort((a, b) => a.id - b.id),
        ranks: [...(db.ranks ?? [])].sort((a, b) => a.id - b.id),
        members: [...(db.members ?? [])].sort((a, b) => a.id - b.id),
        gallery: [...(db.gallery ?? [])].sort((a, b) => a.id - b.id),
        stories: [...(db.stories ?? [])].sort((a, b) => a.id - b.id),
        applications: [...(db.applications ?? [])].sort((a, b) => a.id - b.id),
      },
    };
  }

  await ensureSchemaAndSeed();
  const [siteContent, divRows, rankRows, memberRows, galleryRows, storyRows, appRows] = await Promise.all([
    getSiteContent(),
    sql`SELECT id, name, description, display_order FROM divisions ORDER BY id ASC`,
    sql`SELECT id, name, hierarchy_level, description FROM ranks ORDER BY id ASC`,
    sql`SELECT id, ic_name, avatar_url, division, rank, bio, is_high_command, display_order, status, created_at, updated_at FROM members ORDER BY id ASC`,
    sql`SELECT id, title, image_url, category, taken_at FROM gallery ORDER BY id ASC`,
    sql`SELECT id, title, story_date, participants, narrative, panels FROM stories ORDER BY id ASC`,
    sql`SELECT id, ic_name, ooc_age, discord_tag, active_hours, rp_experience, reason, status, admin_notes, created_at, updated_at FROM recruitment_applications ORDER BY id ASC`,
  ]);

  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    sourceBrand: siteContent.brand.name,
    data: {
      siteContent,
      divisions: divRows.map((r) => ({
        id: Number(r.id),
        name: String(r.name ?? ''),
        description: String(r.description ?? ''),
        display_order: Number(r.display_order ?? 100),
      })),
      ranks: rankRows.map((r) => ({
        id: Number(r.id),
        name: String(r.name ?? ''),
        hierarchy_level: Number(r.hierarchy_level ?? 100),
        description: String(r.description ?? ''),
      })),
      members: memberRows.map(normalizeMemberRow),
      gallery: galleryRows.map(toGalleryItem),
      stories: storyRows.map(toStory),
      applications: appRows.map(toApplication),
    },
  };
}

function normalizePositiveInt(value: unknown, fallback: number): number {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : fallback;
}

export async function restoreDatabaseBackup(
  rawInput: unknown,
  mode: 'full' | 'content-only' = 'full'
): Promise<{
  mode: 'full' | 'content-only';
  counts: {
    divisions: number;
    ranks: number;
    members: number;
    gallery: number;
    stories: number;
    applications: number;
  };
}> {
  if (!rawInput || typeof rawInput !== 'object') {
    throw new Error('File backup JSON tidak valid.');
  }
  const input = rawInput as Partial<DatabaseBackupFile>;
  if (input.schemaVersion !== 1 || !input.data || typeof input.data !== 'object') {
    throw new Error('Format atau versi schema backup tidak didukung (wajib schemaVersion: 1).');
  }

  const rawData = input.data as unknown as Record<string, unknown>;
  if (!rawData.siteContent || typeof rawData.siteContent !== 'object') {
    throw new Error('Data siteContent tidak ditemukan di dalam file backup.');
  }
  const siteContent = deepMergeContent(DEFAULT_SITE_CONTENT, rawData.siteContent as Partial<SiteContent>);

  if (mode === 'content-only') {
    await updateSiteContent(siteContent);
    return {
      mode,
      counts: { divisions: 0, ranks: 0, members: 0, gallery: 0, stories: 0, applications: 0 },
    };
  }

  // Full restore empties every table first, so a file missing one would silently delete it.
  const table = (key: string): unknown[] => {
    const rows = rawData[key];
    if (!Array.isArray(rows)) {
      throw new Error(`Backup tidak lengkap: data "${key}" tidak ada. Full restore dibatalkan.`);
    }
    return rows;
  };
  const rawDivisions = table('divisions');
  const rawRanks = table('ranks');
  const rawMembers = table('members');
  const rawGallery = table('gallery');
  const rawStories = table('stories');
  const rawApps = table('applications');

  const divisions: DivisionItem[] = rawDivisions.map((d, i) => {
    const r = (d ?? {}) as Record<string, unknown>;
    return {
      id: normalizePositiveInt(r.id, i + 1),
      name: String(r.name ?? '').trim() || `Division ${i + 1}`,
      description: String(r.description ?? ''),
      display_order: Number(r.display_order ?? 100),
    };
  });

  const ranks: RankItem[] = rawRanks.map((rk, i) => {
    const r = (rk ?? {}) as Record<string, unknown>;
    return {
      id: normalizePositiveInt(r.id, i + 1),
      name: String(r.name ?? '').trim() || `Rank ${i + 1}`,
      hierarchy_level: Number(r.hierarchy_level ?? 100),
      description: String(r.description ?? ''),
    };
  });

  const members: Member[] = rawMembers.map((m, i) => {
    const r = (m ?? {}) as Record<string, unknown>;
    return {
      id: normalizePositiveInt(r.id, i + 1),
      ic_name: String(r.ic_name ?? '').trim() || `Member ${i + 1}`,
      avatar_url: String(r.avatar_url ?? ''),
      division: String(r.division ?? ''),
      rank: String(r.rank ?? ''),
      bio: String(r.bio ?? ''),
      is_high_command: Boolean(r.is_high_command),
      display_order: Number(r.display_order ?? 100),
      status: (['Active', 'Inactive', 'Retired'].includes(String(r.status))
        ? String(r.status)
        : 'Active') as MemberStatus,
    };
  });

  const gallery: GalleryItem[] = rawGallery.map((g, i) => {
    const r = (g ?? {}) as Record<string, unknown>;
    return {
      id: normalizePositiveInt(r.id, i + 1),
      title: String(r.title ?? '').trim() || `Photo ${i + 1}`,
      image_url: String(r.image_url ?? ''),
      category: String(r.category ?? ''),
      taken_at: String(r.taken_at ?? ''),
    };
  });

  const stories: Story[] = rawStories.map((s, i) => {
    const r = (s ?? {}) as Record<string, unknown>;
    return {
      id: normalizePositiveInt(r.id, i + 1),
      title: String(r.title ?? '').trim() || `Story ${i + 1}`,
      story_date: String(r.story_date ?? ''),
      participants: String(r.participants ?? ''),
      narrative: String(r.narrative ?? ''),
      panels: Array.isArray(r.panels)
        ? r.panels.map((p) => {
            const pr = (p ?? {}) as Record<string, unknown>;
            return { image_url: String(pr.image_url ?? ''), text: String(pr.text ?? '') };
          })
        : [],
    };
  });

  const applications: RecruitmentApplication[] = rawApps.map((a, i) => {
    const r = (a ?? {}) as Record<string, unknown>;
    return {
      id: normalizePositiveInt(r.id, i + 1),
      ic_name: String(r.ic_name ?? '').trim() || `Applicant ${i + 1}`,
      ooc_age: r.ooc_age === null || r.ooc_age === undefined || r.ooc_age === '' ? null : Number(r.ooc_age),
      discord_tag: String(r.discord_tag ?? ''),
      active_hours: String(r.active_hours ?? ''),
      rp_experience: String(r.rp_experience ?? ''),
      reason: String(r.reason ?? ''),
      status: (['pending', 'interview', 'accepted', 'rejected'].includes(String(r.status))
        ? String(r.status)
        : 'pending') as RecruitmentStatus,
      admin_notes: String(r.admin_notes ?? ''),
    };
  });

  const counts = {
    divisions: divisions.length,
    ranks: ranks.length,
    members: members.length,
    gallery: gallery.length,
    stories: stories.length,
    applications: applications.length,
  };

  const sql = getSql();
  if (!sql) {
    const maxId = <T extends { id: number }>(arr: T[]) => arr.reduce((m, x) => Math.max(m, x.id), 0) + 1;
    await writeLocalDb({
      siteContent,
      divisions,
      ranks,
      members,
      gallery,
      stories,
      applications,
      nextDivisionId: maxId(divisions),
      nextRankId: maxId(ranks),
      nextId: maxId(members),
      nextGalleryId: maxId(gallery),
      nextStoryId: maxId(stories),
      nextApplicationId: maxId(applications),
    });
    return { mode, counts };
  }

  await ensureSchemaAndSeed();

  if (neonClient) {
    await neonClient.transaction((tx) => {
      const ops = [
        tx`INSERT INTO site_settings (key, data, updated_at) VALUES ('main', ${JSON.stringify(siteContent)}::jsonb, NOW()) ON CONFLICT (key) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()`,
        tx`TRUNCATE TABLE divisions, ranks, members, gallery, stories, recruitment_applications RESTART IDENTITY`,
      ];
      for (const d of divisions) {
        ops.push(
          tx`INSERT INTO divisions (id, name, description, display_order) VALUES (${d.id}, ${d.name}, ${d.description}, ${d.display_order})`
        );
      }
      for (const rk of ranks) {
        ops.push(
          tx`INSERT INTO ranks (id, name, hierarchy_level, description) VALUES (${rk.id}, ${rk.name}, ${rk.hierarchy_level}, ${rk.description})`
        );
      }
      for (const m of members) {
        ops.push(
          tx`INSERT INTO members (id, ic_name, avatar_url, division, rank, bio, is_high_command, display_order, status) VALUES (${m.id}, ${m.ic_name}, ${m.avatar_url}, ${m.division}, ${m.rank}, ${m.bio}, ${m.is_high_command}, ${m.display_order}, ${m.status})`
        );
      }
      for (const g of gallery) {
        ops.push(
          tx`INSERT INTO gallery (id, title, image_url, category, taken_at) VALUES (${g.id}, ${g.title}, ${g.image_url}, ${g.category}, ${g.taken_at})`
        );
      }
      for (const s of stories) {
        ops.push(
          tx`INSERT INTO stories (id, title, story_date, participants, narrative, panels) VALUES (${s.id}, ${s.title}, ${s.story_date}, ${s.participants}, ${s.narrative}, ${JSON.stringify(s.panels)}::jsonb)`
        );
      }
      for (const a of applications) {
        ops.push(
          tx`INSERT INTO recruitment_applications (id, ic_name, ooc_age, discord_tag, active_hours, rp_experience, reason, status, admin_notes) VALUES (${a.id}, ${a.ic_name}, ${a.ooc_age}, ${a.discord_tag}, ${a.active_hours}, ${a.rp_experience}, ${a.reason}, ${a.status}, ${a.admin_notes})`
        );
      }
      ops.push(
        tx`SELECT setval(pg_get_serial_sequence('divisions', 'id'), COALESCE((SELECT MAX(id) FROM divisions), 0) + 1, false)`,
        tx`SELECT setval(pg_get_serial_sequence('ranks', 'id'), COALESCE((SELECT MAX(id) FROM ranks), 0) + 1, false)`,
        tx`SELECT setval(pg_get_serial_sequence('members', 'id'), COALESCE((SELECT MAX(id) FROM members), 0) + 1, false)`,
        tx`SELECT setval(pg_get_serial_sequence('gallery', 'id'), COALESCE((SELECT MAX(id) FROM gallery), 0) + 1, false)`,
        tx`SELECT setval(pg_get_serial_sequence('stories', 'id'), COALESCE((SELECT MAX(id) FROM stories), 0) + 1, false)`,
        tx`SELECT setval(pg_get_serial_sequence('recruitment_applications', 'id'), COALESCE((SELECT MAX(id) FROM recruitment_applications), 0) + 1, false)`
      );
      return ops;
    });
    return { mode, counts };
  }

  if (pgPool) {
    const client = await pgPool.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        `INSERT INTO site_settings (key, data, updated_at) VALUES ('main', $1::jsonb, NOW()) ON CONFLICT (key) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()`,
        [JSON.stringify(siteContent)]
      );
      await client.query(
        'TRUNCATE TABLE divisions, ranks, members, gallery, stories, recruitment_applications RESTART IDENTITY'
      );
      for (const d of divisions) {
        await client.query(
          'INSERT INTO divisions (id, name, description, display_order) VALUES ($1, $2, $3, $4)',
          [d.id, d.name, d.description, d.display_order]
        );
      }
      for (const rk of ranks) {
        await client.query(
          'INSERT INTO ranks (id, name, hierarchy_level, description) VALUES ($1, $2, $3, $4)',
          [rk.id, rk.name, rk.hierarchy_level, rk.description]
        );
      }
      for (const m of members) {
        await client.query(
          'INSERT INTO members (id, ic_name, avatar_url, division, rank, bio, is_high_command, display_order, status) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)',
          [m.id, m.ic_name, m.avatar_url, m.division, m.rank, m.bio, m.is_high_command, m.display_order, m.status]
        );
      }
      for (const g of gallery) {
        await client.query(
          'INSERT INTO gallery (id, title, image_url, category, taken_at) VALUES ($1, $2, $3, $4, $5)',
          [g.id, g.title, g.image_url, g.category, g.taken_at]
        );
      }
      for (const s of stories) {
        await client.query(
          'INSERT INTO stories (id, title, story_date, participants, narrative, panels) VALUES ($1, $2, $3, $4, $5, $6::jsonb)',
          [s.id, s.title, s.story_date, s.participants, s.narrative, JSON.stringify(s.panels)]
        );
      }
      for (const a of applications) {
        await client.query(
          'INSERT INTO recruitment_applications (id, ic_name, ooc_age, discord_tag, active_hours, rp_experience, reason, status, admin_notes) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)',
          [a.id, a.ic_name, a.ooc_age, a.discord_tag, a.active_hours, a.rp_experience, a.reason, a.status, a.admin_notes]
        );
      }
      for (const tbl of ['divisions', 'ranks', 'members', 'gallery', 'stories', 'recruitment_applications']) {
        await client.query(
          `SELECT setval(pg_get_serial_sequence('${tbl}', 'id'), COALESCE((SELECT MAX(id) FROM ${tbl}), 0) + 1, false)`
        );
      }
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  return { mode, counts };
}
