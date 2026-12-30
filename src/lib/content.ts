import { getCollection } from 'astro:content';
import { readingTime } from './format';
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
    status: entry.data.status,
    stack: entry.data.stack,
    keywords: entry.data.keywords,
    world: entry.data.world,
    accent: entry.data.accent,
    href: `/work/${entry.id}/`,
  }));
}

export async function getJournalEntries() {
  const entries = await getCollection('journal', ({ data }) => !data.draft);
  return entries.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export interface JournalCard {
  id: string;
  title: string;
  description: string;
  pubDate: Date;
  tags: string[];
  placeholder: boolean;
  readingMinutes: number;
  href: string;
}

export async function getJournalCards(): Promise<JournalCard[]> {
  const entries = await getJournalEntries();
  return entries.map((entry) => ({
    id: entry.id,
    title: entry.data.title,
    description: entry.data.description,
    pubDate: entry.data.pubDate,
    tags: entry.data.tags,
    placeholder: entry.data.placeholder,
    readingMinutes: readingTime(entry.body),
    href: `/journal/${entry.id}/`,
  }));
}

export async function getSearchItems(): Promise<SearchItem[]> {
  const [work, journal] = await Promise.all([getWorkCards(), getJournalCards()]);

  const pages: SearchItem[] = [
    { title: 'Home', subtitle: 'Ideas, made to run.', href: '/', group: 'Pages' },
    { title: 'Work', subtitle: 'Products, research and experiments.', href: '/work/', group: 'Pages' },
    { title: 'Journal', subtitle: 'Field notes on software and making things.', href: '/journal/', group: 'Pages' },
    { title: 'About', subtitle: 'Background, approach and contact.', href: '/about/', group: 'Pages' },
  ];

  return [
    ...pages,
    ...work.map<SearchItem>((item) => ({
      title: item.title,
      subtitle: item.tagline,
      href: item.href,
      group: 'Work',
      meta: item.kind,
      keywords: [item.slug.replace(/-/g, ' '), item.stack.join(' '), item.keywords.join(' ')].join(' '),
    })),
    ...journal.map<SearchItem>((item) => ({
      title: item.title,
      subtitle: item.description,
      href: item.href,
      group: 'Journal',
      meta: item.placeholder ? 'Sample entry' : `${item.readingMinutes} min read`,
      keywords: item.tags.join(' '),
    })),
  ];
}
