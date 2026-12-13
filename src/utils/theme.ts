import type { ThemePalette } from '@/types/content';

export const DEFAULT_THEME_PALETTE: ThemePalette = {
  dark: '#171614',
  surface: '#211E19',
  surface2: '#29241E',
  accent: '#A96530',
  gold: '#C99A54',
  cream: '#E8DFD0',
  muted: '#92877A',
};

export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  palette: ThemePalette;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'cartel-gold',
    name: 'Cartel Gold (Default)',
    description: 'Palet emas hangat & obsidian klasik Los Siniestros.',
    palette: { ...DEFAULT_THEME_PALETTE },
  },
  {
    id: 'crimson-syndicate',
    name: 'Crimson Syndicate',
    description: 'Merah darah tegas untuk faksi berhaluan agresif.',
    palette: {
      dark: '#141012',
      surface: '#1F181B',
      surface2: '#2B2024',
      accent: '#9E2A3B',
      gold: '#D94E5C',
      cream: '#F0E6E8',
      muted: '#9A8589',
    },
  },
  {
    id: 'emerald-vice',
    name: 'Emerald Vice',
    description: 'Hijau zamrud gelap bernuansa Vice City & kartel klasik.',
    palette: {
      dark: '#101614',
      surface: '#17211E',
      surface2: '#1F2D28',
      accent: '#2E7D5B',
      gold: '#4ABA8A',
      cream: '#E2EFE9',
      muted: '#7F9A8F',
    },
  },
  {
    id: 'midnight-violet',
    name: 'Midnight Violet',
    description: 'Ungu neon elegan di atas dasar malam pekat.',
    palette: {
      dark: '#121218',
      surface: '#1A1A24',
      surface2: '#232332',
      accent: '#6D4AFF',
      gold: '#A78BFA',
      cream: '#EAE8F5',
      muted: '#8E8AA8',
    },
  },
  {
    id: 'obsidian-steel',
    name: 'Obsidian Steel',
    description: 'Biru baja dingin dan profesional untuk sindikat modern.',
    palette: {
      dark: '#121417',
      surface: '#1B1E23',
      surface2: '#252A31',
      accent: '#4F6D8A',
      gold: '#7FA4C7',
      cream: '#E5EAF0',
      muted: '#8893A0',
    },
  },
];

const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

function safeHex(value: unknown, fallback: string): string {
  const s = typeof value === 'string' ? value.trim() : '';
  return HEX_COLOR_RE.test(s) ? s : fallback;
}

export function applyThemePalette(theme?: Partial<ThemePalette>): void {
  if (typeof document === 'undefined') return;
  const resolved: ThemePalette = {
    dark: safeHex(theme?.dark, DEFAULT_THEME_PALETTE.dark),
    surface: safeHex(theme?.surface, DEFAULT_THEME_PALETTE.surface),
    surface2: safeHex(theme?.surface2, DEFAULT_THEME_PALETTE.surface2),
    accent: safeHex(theme?.accent, DEFAULT_THEME_PALETTE.accent),
    gold: safeHex(theme?.gold, DEFAULT_THEME_PALETTE.gold),
    cream: safeHex(theme?.cream, DEFAULT_THEME_PALETTE.cream),
    muted: safeHex(theme?.muted, DEFAULT_THEME_PALETTE.muted),
  };

  const root = document.documentElement;
  root.style.setProperty('--color-dark', resolved.dark);
  root.style.setProperty('--color-surface', resolved.surface);
  root.style.setProperty('--color-surface2', resolved.surface2);
  root.style.setProperty('--color-accent', resolved.accent);
  root.style.setProperty('--color-gold', resolved.gold);
  root.style.setProperty('--color-cream', resolved.cream);
  root.style.setProperty('--color-muted', resolved.muted);

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', resolved.dark);
  }
}
