export const site = {
  name: 'Richard Armuelles',
  role: 'Independent software developer & product builder',
  location: 'Panamá, Panamá',
  timezone: 'America/Panama',
  utcOffset: 'UTC−5',
  email: 'admin@kurai021.com',
  github: 'https://github.com/kurai021',
  url: 'https://kurai021.github.io',
  description:
    'Richard Armuelles is an independent software developer and product builder in Panamá. Since 2013 he has built web experiments, games, APIs, desktop tools and Linux-native software.',
} as const;

export const navigation = [
  { href: '/work/', label: 'Work' },
  { href: '/journal/', label: 'Journal' },
  { href: '/machine/', label: 'Machine' },
  { href: '/about/', label: 'About' },
] as const;

export const capabilities = [
  { id: 'product', label: 'Product engineering' },
  { id: 'interaction', label: 'Interface & interaction' },
  { id: 'desktop', label: 'Desktop & Linux' },
  { id: 'systems', label: 'Systems & low-level' },
  { id: 'data', label: 'Data & research' },
] as const;

export type CapabilityId = (typeof capabilities)[number]['id'];

export interface SearchItem {
  title: string;
  subtitle: string;
  href: string;
  group: 'Pages' | 'Case studies' | 'Journey' | 'Journal';
  meta?: string;
  /** Extra search terms, not displayed. */
  keywords?: string;
}

export interface WorkCard {
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  order: number;
  kind: string;
  role: string;
  status: string;
  years: string;
  stack: string[];
  capabilities: CapabilityId[];
  keywords: string[];
  accent: string;
  cover: WorkCover;
  href: string;
}

export type WorkCover =
  | { type: 'image'; src: string; alt: string; fit: 'wide' | 'contain'; tone?: string }
  | { type: 'video'; src: string; srcMp4?: string; poster: string; alt: string }
  | { type: 'type'; eyebrow: string; lines: string[]; footnote?: string };
