import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const linkSchema = z.object({
  label: z.string(),
  href: z.string(),
  primary: z.boolean().default(false),
});

const coverSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('image'),
    src: z.string(),
    alt: z.string(),
    fit: z.enum(['wide', 'contain']).default('wide'),
    tone: z.enum(['neutral', 'warm', 'dark']).default('neutral'),
  }),
  z.object({
    type: z.literal('video'),
    src: z.string(),
    srcMp4: z.string().optional(),
    poster: z.string(),
    alt: z.string(),
  }),
  z.object({
    type: z.literal('type'),
    eyebrow: z.string(),
    lines: z.array(z.string()),
    footnote: z.string().optional(),
  }),
]);

const work = defineCollection({
  loader: glob({
    base: './src/content/work',
    pattern: '**/*.md',
  }),
  schema: z.object({
    title: z.string(),
    tagline: z.string(),
    summary: z.string(),
    order: z.number(),
    kind: z.string(),
    role: z.string(),
    status: z.string(),
    years: z.string(),
    stack: z.array(z.string()).default([]),
    capabilities: z.array(
      z.enum(['product', 'interaction', 'desktop', 'systems', 'data']),
    ),
    keywords: z.array(z.string()).default([]),
    links: z.array(linkSchema).default([]),
    accent: z.string(),
    cover: coverSchema,
    draft: z.boolean().default(false),
  }),
});

const journal = defineCollection({
  loader: glob({
    base: './src/content/journal',
    pattern: '**/*.md',
  }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    accent: z.string().optional(),
    cover: z.object({
      src: z.string().startsWith('/'),
      alt: z.string(),
      position: z.string().default('center'),
    }).optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { work, journal };
