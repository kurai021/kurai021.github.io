import { getCollection } from 'astro:content';
import { eras, trail } from '../data/journey';
import type { SearchItem, WorkCard } from './site';

export async function getWorkEntries() {
  const entries = await getCollection('work', ({ data }) => !data.draft);
  return entries.sort((a, b) => a.data.order - b.data.order);
}

export async function getWorkCards(): Promise<WorkCard[]> {
  const entries = await getWorkEntries();
  return entries.map((entry) => ({
    slug: entry.id,
    title: entry.data.title,
    tagline: entry.data.tagline,
    summary: entry.data.summary,
    order: entry.data.order,
    kind: entry.data.kind,
    role: entry.data.role,
    status: entry.data.status,
    years: entry.data.years,
    stack: entry.data.stack,
    capabilities: entry.data.capabilities,
    keywords: entry.data.keywords,
    accent: entry.data.accent,
    cover: entry.data.cover,
    href: `/work/${entry.id}/`,
  }));
}

export async function getSearchItems(): Promise<SearchItem[]> {
  const work = await getWorkCards();

  const pages: SearchItem[] = [
    {
      title: 'Home',
      subtitle: 'The throughline, selected evidence and the live machine.',
      href: '/',
      group: 'Pages',
      keywords: 'start journey index',
    },
    {
      title: 'Work',
      subtitle: 'Case studies and a short, selected journey through the work since 2013.',
      href: '/work/',
      group: 'Pages',
      keywords: 'projects evidence archive',
    },
    {
      title: 'Machine',
      subtitle: 'Boot a real Linux machine in your browser.',
      href: '/machine/',
      group: 'Pages',
      keywords: 'linux v86 wasm emulator terminal console experiment',
    },
    {
      title: 'About',
      subtitle: 'Capabilities, stack, approach and contact.',
      href: '/about/',
      group: 'Pages',
      keywords: 'hire contact cv resume skills',
    },
  ];

  const caseStudies: SearchItem[] = work.map((item) => ({
    title: item.title,
    subtitle: item.tagline,
    href: item.href,
    group: 'Case studies',
    meta: item.kind,
    keywords: [
      item.slug.replace(/-/g, ' '),
      item.stack.join(' '),
      item.capabilities.join(' '),
      item.keywords.join(' '),
    ].join(' '),
  }));

  const eraItems: SearchItem[] = eras.map((era) => ({
    title: `${era.years} — ${era.label}`,
    subtitle: era.summary,
    href: '/#throughline',
    group: 'Journey',
    meta: 'Chapter',
    keywords: era.highlights.map((h) => h.name).join(' '),
  }));

  const trailItems: SearchItem[] = trail.flatMap((group) =>
    group.items.map((item) => ({
      title: item.name,
      subtitle: item.note,
      href: '/work/#trail',
      group: 'Trail' as const,
      meta: item.year,
      keywords: `trail ${group.eraId} ${item.name.replace(/[-_]/g, ' ')}`,
    })),
  );

  return [...pages, ...caseStudies, ...eraItems, ...trailItems];
}
