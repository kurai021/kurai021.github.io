import { getCollection } from 'astro:content';
import { eras, trail } from '../data/journey';
import type { SearchItem, WorkCard } from './site';
import { getJournalEntries } from './journal';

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
  const [work, journal] = await Promise.all([getWorkCards(), getJournalEntries()]);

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
      title: 'Journal',
      subtitle: 'Notes, essays and field observations from the work in progress.',
      href: '/journal/',
      group: 'Pages',
      keywords: 'writing notes essays field notes thoughts',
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

  const journalItems: SearchItem[] = journal.map((entry) => ({
    title: entry.data.title,
    subtitle: entry.data.description,
    href: `/journal/${entry.id}/`,
    group: 'Journal',
    meta: entry.data.pubDate.toLocaleDateString('en', { timeZone: 'UTC', year: 'numeric', month: 'short' }),
    keywords: [entry.id.replace(/-/g, ' '), ...entry.data.tags].join(' '),
  }));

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
    href: '/#journey',
    group: 'Journey',
    meta: 'Chapter',
    keywords: era.highlights.map((h) => h.name).join(' '),
  }));

  const trailItems: SearchItem[] = trail.flatMap((group) =>
    group.items.map((item) => ({
      title: item.name,
      subtitle: item.note,
      href: '/#journey',
      group: 'Journey' as const,
      meta: item.year,
      keywords: `trail ${group.eraId} ${item.name.replace(/[-_]/g, ' ')}`,
    })),
  );

  return [...pages, ...caseStudies, ...journalItems, ...eraItems, ...trailItems];
}
