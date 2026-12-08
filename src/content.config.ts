import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(), // two sentences; shown on the index and home page
    kind: z.string(), // e.g. "Research"
    status: z.string().optional(),
    order: z.number(), // lower = earlier in lists
  }),
});

const updates = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/updates' }),
  schema: z.object({
    date: z.coerce.date(),
    title: z.string(), // the one-line change
    seq: z.number().default(0), // tie-break for same-day entries (higher = newer)
    metrics: z.array(z.object({ label: z.string(), value: z.string() })).optional(),
  }),
});

export const collections = { projects, updates };
