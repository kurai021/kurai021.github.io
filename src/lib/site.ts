export const site = {
  name: 'Richard Armuelles',
  shortName: 'R. Armuelles',
  role: 'Independent software developer & product builder',
  location: 'Panamá, Panamá',
  timezone: 'America/Panama',
  utcOffset: 'UTC−5',
  email: 'admin@kurai021.com',
  github: 'https://github.com/kurai021',
  url: 'https://kurai021.github.io',
  description:
    'Richard Armuelles is an independent software developer and product builder in Panamá. Products, experiments, and field notes on making ideas run.',
} as const;

export const navigation = [
  { href: '/work/', label: 'Work', index: '01' },
  { href: '/journal/', label: 'Journal', index: '02' },
  { href: '/about/', label: 'About', index: '03' },
] as const;

export interface SearchItem {
  title: string;
  subtitle: string;
  href: string;
  group: 'Pages' | 'Work' | 'Journal';
  meta?: string;
  /** Extra search terms, not displayed. */
  keywords?: string;
  external?: boolean;
}

export interface WorkCard {
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  order: number;
  kind: string;
  status: string;
  stack: string[];
  keywords: string[];
  world: 'hanji' | 'telos' | 'palm' | 'worm';
  accent: string;
  href: string;
}
