import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    titleEn: z.string(),
    summary: z.string(),
    summaryEn: z.string(),
    date: z.coerce.date(),
    category: z.enum(['kernel', 'tools', 'notes']),
    tags: z.array(z.string()),
    readingMinutes: z.number().int().positive(),
  }),
});

export const collections = { posts };
