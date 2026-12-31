import { getCollection, type CollectionEntry } from 'astro:content';

export type JournalEntry = CollectionEntry<'journal'>;

export interface JournalCover {
  src: string;
  alt: string;
  position: string;
}

export async function getJournalEntries(): Promise<JournalEntry[]> {
  const entries = await getCollection('journal', ({ data }) => !data.draft);
  return entries.sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}

/**
 * Prefer an explicitly art-directed cover. When it is omitted, use the first
 * root-relative or remote Markdown image so a post can supply its own card art.
 * Relative asset paths are intentionally not guessed: place shared images in
 * public/media/journal and reference them with a leading slash.
 */
export function getJournalCover(entry: JournalEntry): JournalCover | null {
  if (entry.data.cover) return entry.data.cover;

  const body = entry.body ?? '';
  const markdownImage = body.match(/!\\[([^\\]]*)\\]\\(\\s*(?:<([^>]+)>|([^\\s)]+))/);
  const htmlImage = body.match(/<img\\b[^>]*\\bsrc=["']([^"']+)["'][^>]*>/i);

  const src = markdownImage?.[2] ?? markdownImage?.[3] ?? htmlImage?.[1];
  if (!src || (!src.startsWith('/') && !/^https?:\\/\\//i.test(src))) return null;

  const alt = markdownImage?.[1]?.trim() || entry.data.title;
  return { src, alt, position: 'center' };
}

export function getReadingTime(entry: JournalEntry): number {
  const words = (entry.body ?? '').trim().split(/\\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}
