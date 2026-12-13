export type MemberStatus = 'Active' | 'Inactive' | 'Retired';

export interface Member {
  id: number;
  ic_name: string;
  avatar_url: string;
  division: string;
  rank: string;
  bio: string;
  is_high_command: boolean;
  display_order: number;
  status: MemberStatus;
  created_at?: string;
  updated_at?: string;
}

export interface MemberPayload {
  ic_name: string;
  avatar_url: string;
  division: string;
  rank: string;
  bio: string;
  is_high_command: boolean;
  display_order: number;
  status: MemberStatus;
}

export interface DivisionItem {
  id: number;
  name: string;
  description: string;
  display_order: number;
}

export interface RankItem {
  id: number;
  name: string;
  hierarchy_level: number;
  description: string;
}

export interface PaginatedMembers {
  items: Member[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  divisions: string[];
}

export interface GalleryItem {
  id: number;
  title: string;
  image_url: string;
  category: string;
  /** YYYY-MM-DD, or '' when unknown */
  taken_at: string;
}

export type GalleryPayload = Omit<GalleryItem, 'id'>;

export interface PaginatedGallery {
  items: GalleryItem[];
  total: number;
  page: number;
  totalPages: number;
  categories: string[];
}

export interface StoryPanel {
  image_url: string;
  text: string;
}

export interface StoryPayload {
  title: string;
  /** YYYY-MM-DD, or '' when unknown */
  story_date: string;
  participants: string;
  /** Markdown opening text, or '' */
  narrative: string;
  panels: StoryPanel[];
}

export interface Story extends StoryPayload {
  id: number;
}

export interface StorySummary {
  id: number;
  title: string;
  story_date: string;
  participants: string;
  cover_url: string;
  panel_count: number;
}

export interface IdentityStat {
  label: string;
  value: string;
  accent: boolean;
}

export interface ThemePalette {
  dark: string;
  surface: string;
  surface2: string;
  accent: string;
  gold: string;
  cream: string;
  muted: string;
}

export interface TerritoryZone {
  name: string;
  tag: string;
  description: string;
}

export interface RuleGroup {
  title: string;
  tag: string;
  items: string[];
}

export type RecruitmentStatus = 'pending' | 'interview' | 'accepted' | 'rejected';

export interface RecruitmentApplication {
  id: number;
  ic_name: string;
  ooc_age: number | null;
  discord_tag: string;
  active_hours: string;
  rp_experience: string;
  reason: string;
  status: RecruitmentStatus;
  admin_notes: string;
  created_at?: string;
  updated_at?: string;
}

export interface RecruitmentPayload {
  ic_name: string;
  ooc_age: number | null;
  discord_tag: string;
  active_hours: string;
  rp_experience: string;
  reason: string;
}

export interface DatabaseBackupData {
  siteContent: SiteContent;
  divisions: DivisionItem[];
  ranks: RankItem[];
  members: Member[];
  gallery: GalleryItem[];
  stories: Story[];
  applications: RecruitmentApplication[];
}

export interface DatabaseBackupFile {
  schemaVersion: number;
  exportedAt: string;
  sourceBrand?: string;
  data: DatabaseBackupData;
}

export interface SiteContent {
  theme: ThemePalette;
  brand: {
    shortName: string;
    name: string;
    tagline: string;
    logoUrl: string;
    navJoinText: string;
  };
  hero: {
    eyebrow: string;
    titleTop: string;
    titleAccent: string;
    subtitle: string;
    primaryBtnText: string;
    primaryBtnHref: string;
    secondaryBtnText: string;
    bottomMotif: string;
    codeLabel: string;
    bgImageUrl: string;
    characterImageUrl: string;
  };
  identity: {
    eyebrow: string;
    titleLine1: string;
    titleLine2: string;
    titleAccent: string;
    paragraph1: string;
    paragraph2: string;
    stats: IdentityStat[];
  };
  story: {
    eyebrow: string;
    titlePrefix: string;
    titleAccent: string;
    subtitle: string;
    chapter1: {
      number: string;
      badge: string;
      eyebrow: string;
      titleTop: string;
      titleAccent: string;
      paragraphs: string[];
      imageUrl: string;
    };
    chapter2: {
      number: string;
      badge: string;
      eyebrow: string;
      titleTop: string;
      titleAccent: string;
      paragraphs: string[];
      imageUrl: string;
    };
    chapter3: {
      eyebrow: string;
      titleTop: string;
      titleAccent: string;
      paragraphs: string[];
      quote: string;
    };
  };
  command: {
    eyebrow: string;
    titlePrefix: string;
    titleAccent: string;
    subtitle: string;
    viewAllBtnText: string;
    footnote: string;
  };
  territory: {
    eyebrow: string;
    titleTop: string;
    titleAccent: string;
    description: string;
    badgeText: string;
    watermark: string;
    bgImageUrl: string;
    zones: TerritoryZone[];
  };
  recruitment: {
    eyebrow: string;
    titleTop: string;
    titleAccent: string;
    description: string;
    ctaText: string;
    helperText: string;
  };
  joinModal: {
    eyebrow: string;
    title: string;
    subtitle: string;
    requirementsTitle: string;
    requirements: string[];
    discordLabel: string;
    discordUrl: string;
    whatsappLabel: string;
    whatsappUrl: string;
    discordWebhookUrl?: string;
  };
  rules: {
    eyebrow: string;
    titleTop: string;
    titleAccent: string;
    subtitle: string;
    groups: RuleGroup[];
  };
  footer: {
    copyright: string;
    subtext: string;
    motto: string;
    discordLabel: string;
    discordUrl: string;
  };
  seo: {
    siteTitle: string;
    metaDescription: string;
    keywords: string;
    canonicalBaseUrl: string;
    ogTitle: string;
    ogDescription: string;
    ogSiteName: string;
    ogImageUrl: string;
    twitterCard: 'summary_large_image' | 'summary';
    robotsIndex: boolean;
  };
}
