import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const common = {
  title: z.string(),
  summary: z.string(),
  date: z.coerce.date(),
  draft: z.boolean().default(false),
  // Shown at the end of the page AND in interview mode.
  questions: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
};

const topics = defineCollection({
  loader: glob({ pattern: '[!_]*.{md,mdx}', base: './src/content/topics' }),
  // `in` is the id of a group in src/data/tree.ts
  schema: z.object({ ...common, in: z.string(), order: z.number().default(99), remember: z.array(z.string()).default([]), example: z.string().optional() }),
});

const essays = defineCollection({
  loader: glob({ pattern: '[!_]*.{md,mdx}', base: './src/content/essays' }),
  schema: z.object({ ...common, topic: z.string() }),
});

export const collections = { topics, essays };
