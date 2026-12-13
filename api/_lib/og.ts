import type { SiteContent } from '../../src/types/content.js';

const DEFAULT_CANONICAL_BASE = 'https://lossiniestros.vercel.app';

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function resolveAbsoluteUrl(pathOrUrl: string | undefined, baseUrl: string): string {
  const raw = (pathOrUrl ?? '').trim();
  if (!raw || raw.startsWith('data:')) return '';
  if (/^https?:\/\//i.test(raw)) return raw;
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const rel = raw.startsWith('/') ? raw : `/${raw}`;
  return `${cleanBase}${rel}`;
}

function normalizePath(reqPath: string): string {
  const clean = (reqPath || '/').split('?')[0].split('#')[0].trim();
  if (!clean || clean === '/index.html') return '/';
  return clean.startsWith('/') ? clean : `/${clean}`;
}

export interface PageMeta {
  title: string;
  description: string;
  image: string;
}

export function buildSeoHead(
  content: SiteContent,
  reqPath: string,
  requestOrigin: string,
  page?: PageMeta
): { title: string; headHtml: string } {
  const seo = content.seo;
  const brand = content.brand;
  const hero = content.hero;

  const baseUrl = (seo.canonicalBaseUrl || requestOrigin || DEFAULT_CANONICAL_BASE).replace(/\/+$/, '');
  const pathname = normalizePath(reqPath);
  const robots = seo.robotsIndex ? 'index, follow' : 'noindex, nofollow';
  const siteName = seo.ogSiteName || brand.name;
  const twitterCard = seo.twitterCard || 'summary_large_image';

  const ogImage =
    resolveAbsoluteUrl(page?.image, baseUrl) ||
    resolveAbsoluteUrl(seo.ogImageUrl, baseUrl) ||
    resolveAbsoluteUrl(hero.bgImageUrl, baseUrl) ||
    resolveAbsoluteUrl('/images/hero.webp', baseUrl);

  let title = seo.siteTitle || `${brand.name} — ${brand.shortName} | Vice Side`;
  let description = seo.metaDescription || hero.subtitle;
  let ogTitle = seo.ogTitle || `${brand.name} — ${brand.tagline}`;
  let ogDescription = seo.ogDescription || description;
  let canonicalUrl = `${baseUrl}/`;

  if (pathname === '/members') {
    title = `Daftar Anggota — ${brand.name}`;
    description = `Daftar lengkap anggota, divisi, jabatan, dan biografi karakter In-Game ${brand.name} di Vice Side Roleplay.`;
    ogTitle = `Members Roster — ${brand.name}`;
    ogDescription = `Telusuri seluruh struktur dan anggota ${brand.name}.`;
    canonicalUrl = `${baseUrl}/members`;
  } else if (pathname === '/structure') {
    title = `Divisi & Jabatan — ${brand.name}`;
    description = `Struktur komando, pembagian divisi operasional, serta hierarki jabatan resmi ${brand.name} di Vice Side Roleplay.`;
    ogTitle = `Divisi & Jabatan — ${brand.name}`;
    ogDescription = `Pelajari peran tiap divisi dan jenjang jabatan di dalam struktur organisasi ${brand.name}.`;
    canonicalUrl = `${baseUrl}/structure`;
  } else if (pathname === '/gallery') {
    title = `Galeri — ${brand.name}`;
    description = `Foto aktivitas dan momen ${brand.name} di Vice Side Roleplay.`;
    ogTitle = title;
    ogDescription = description;
    canonicalUrl = `${baseUrl}/gallery`;
  } else if (pathname === '/ssrp') {
    title = `SSRP — ${brand.name}`;
    description = `Cerita screenshot roleplay ${brand.name} di Vice Side Roleplay.`;
    ogTitle = title;
    ogDescription = description;
    canonicalUrl = `${baseUrl}/ssrp`;
  } else if (pathname === '/rules') {
    title = `Rules & Code of Conduct — ${brand.name}`;
    description = content.rules?.subtitle || `Aturan internal IC & OOC resmi ${brand.name}.`;
    ogTitle = title;
    ogDescription = description;
    canonicalUrl = `${baseUrl}/rules`;
  } else if (pathname !== '/') {
    canonicalUrl = `${baseUrl}${pathname}`;
  }

  if (page) {
    title = `${page.title} — ${brand.name}`;
    ogTitle = page.title;
    description = page.description || description;
    ogDescription = description;
  }

  const lines: string[] = [
    `<meta name="description" content="${escapeHtml(description)}" />`,
  ];

  if (seo.keywords?.trim()) {
    lines.push(`<meta name="keywords" content="${escapeHtml(seo.keywords.trim())}" />`);
  }

  lines.push(
    `<meta name="robots" content="${escapeHtml(robots)}" />`,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${escapeHtml(siteName)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
    `<meta property="og:title" content="${escapeHtml(ogTitle)}" />`,
    `<meta property="og:description" content="${escapeHtml(ogDescription)}" />`
  );

  if (ogImage) {
    lines.push(`<meta property="og:image" content="${escapeHtml(ogImage)}" />`);
    if (ogImage.startsWith('https://')) {
      lines.push(`<meta property="og:image:secure_url" content="${escapeHtml(ogImage)}" />`);
    }
    lines.push(`<meta property="og:image:alt" content="${escapeHtml(ogTitle)}" />`);
  }

  lines.push(
    `<meta name="twitter:card" content="${escapeHtml(twitterCard)}" />`,
    `<meta name="twitter:title" content="${escapeHtml(ogTitle)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(ogDescription)}" />`
  );

  if (ogImage) {
    lines.push(`<meta name="twitter:image" content="${escapeHtml(ogImage)}" />`);
  }

  return {
    title,
    headHtml: `<!-- OG_META_START -->\n  ${lines.join('\n  ')}\n  <!-- OG_META_END -->`,
  };
}

const HEX_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

function buildDynamicThemeStyle(content: SiteContent): { dark: string; styleTag: string } {
  const t = content.theme;
  if (!t) return { dark: '#141012', styleTag: '' };
  const safe = (v: unknown, fb: string) => (typeof v === 'string' && HEX_RE.test(v.trim()) ? v.trim() : fb);
  const dark = safe(t.dark, '#141012');
  const vars = [
    `--color-dark:${dark}`,
    `--color-surface:${safe(t.surface, '#1F181B')}`,
    `--color-surface2:${safe(t.surface2, '#2B2024')}`,
    `--color-accent:${safe(t.accent, '#9D2A2A')}`,
    `--color-gold:${safe(t.gold, '#DA4E4E')}`,
    `--color-cream:${safe(t.cream, '#F0E6E8')}`,
    `--color-muted:${safe(t.muted, '#9A8589')}`,
  ].join(';');
  return { dark, styleTag: `<style id="lst-dynamic-theme">:root{${vars}}</style>` };
}

export function injectSeoIntoHtml(
  templateHtml: string,
  content: SiteContent,
  reqPath: string,
  requestOrigin: string,
  page?: PageMeta
): string {
  const { title, headHtml } = buildSeoHead(content, reqPath, requestOrigin, page);
  const { dark, styleTag } = buildDynamicThemeStyle(content);

  let html = templateHtml.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeHtml(title)}</title>`
  );

  html = html.replace(
    /<meta name="theme-color" content="[^"]*"\s*\/?>/i,
    `<meta name="theme-color" content="${escapeHtml(dark)}" />`
  );

  const combinedHead = styleTag ? `${headHtml}\n  ${styleTag}` : headHtml;
  const markerRegex = /<!-- OG_META_START -->[\s\S]*?<!-- OG_META_END -->/;
  if (markerRegex.test(html)) {
    html = html.replace(markerRegex, () => combinedHead);
  } else {
    html = html.replace('</head>', `  ${combinedHead}\n</head>`);
  }

  return html;
}
