import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getJournalEntries } from '../lib/content';
import { site } from '../lib/site';

export const GET: APIRoute = async (context) => {
  const entries = await getJournalEntries();

  return rss({
    title: 'Richard Armuelles — Journal',
    description: 'Field notes on software products, design decisions, engineering and making things work.',
    site: context.site ?? site.url,
    items: entries.map((entry) => ({
      title: entry.data.title,
      pubDate: entry.data.pubDate,
      description: entry.data.description,
      link: `/journal/${entry.id}/`,
    })),
    customData: '<language>en-us</language>',
  });
};
