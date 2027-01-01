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

// Where a lesson sits is decided in src/data/tree.ts, not here.
const topics = defineCollection({
  loader: glob({ pattern: '[!_]*.{md,mdx}', base: './src/content/topics' }),
  schema: z.object({ ...common, remember: z.array(z.string()).default([]), example: z.string().optional(), source: z.string().optional(),
    // Story lessons: the opening question, and tough questions with exactly three hints each.
    ask: z.string().optional(),
    // Class-notes lessons: one column, read from top to bottom, without the deeper parts from src/data/deep.
    notes: z.boolean().default(false),
    // A YouTube video about the lesson. The picture is public/videos/<lesson>.webp.
    video: z.object({ id: z.string().length(11), title: z.string(), language: z.string(), minutes: z.number() }).optional(),
    tough: z.array(z.object({ kind: z.enum(['Maths', 'Why', 'Case']), q: z.string(), hints: z.array(z.string()).length(3), a: z.string() })).default([]) }),
});

const essays = defineCollection({
  loader: glob({ pattern: '[!_]*.{md,mdx}', base: './src/content/essays' }),
  schema: z.object({ ...common, topic: z.string() }),
});

export const collections = { topics, essays };
