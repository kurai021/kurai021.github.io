import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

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
    draft: z.boolean().default(false),
    /** Sample entries written to demonstrate the journal format. Clearly labelled in the UI. */
    placeholder: z.boolean().default(false),
    tags: z.array(z.string()).default([]),
  }),
});

const linkSchema = z.object({
  label: z.string(),
  href: z.string(),
  primary: z.boolean().default(false),
});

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
    context: z.string(),
    status: z.string(),
    stack: z.array(z.string()).default([]),
    /** Extra search terms for the command index (synonyms, topics, tools). */
    keywords: z.array(z.string()).default([]),
    links: z.array(linkSchema).default([]),
    world: z.enum(['hanji', 'telos', 'palm', 'worm']),
    accent: z.string(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { journal, work };
