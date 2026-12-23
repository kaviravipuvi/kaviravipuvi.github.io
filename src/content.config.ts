import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

// Questions written at the top of a chapter, note or essay appear at the end
// of that page AND in interview mode.
const questions = z.array(z.object({ q: z.string(), a: z.string() })).default([]);

const common = {
  title: z.string(),
  summary: z.string(),
  topic: z.string(),
  date: z.coerce.date(),
  draft: z.boolean().default(false),
  questions,
};

const guides = defineCollection({
  loader: glob({ pattern: '*/_guide.md', base: './src/content/guides', generateId: ({ entry }) => entry.split('/')[0] }),
  schema: z.object({ title: z.string(), summary: z.string() }),
});

const chapters = defineCollection({
  loader: glob({ pattern: '*/[!_]*.{md,mdx}', base: './src/content/guides' }),
  schema: z.object({ ...common, chapter: z.number() }),
});

const notes = defineCollection({
  loader: glob({ pattern: '[!_]*.{md,mdx}', base: './src/content/notes' }),
  schema: z.object(common),
});

const essays = defineCollection({
  loader: glob({ pattern: '[!_]*.{md,mdx}', base: './src/content/essays' }),
  schema: z.object(common),
});

export const collections = { guides, chapters, notes, essays };
