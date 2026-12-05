import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import site from './data/site.json';
import team from './data/team.json';

const categories = site.categories.map((c) => c.slug);
const authors = team.map((m) => m.id);

const blog = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/blogpost/post' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    category: z.string().refine((v) => categories.includes(v), {
      message: `category galat hai. In me se ek likhein: ${categories.join(', ')}`
    }),
    author: z.string().default('anita-sidar').refine((v) => authors.includes(v), {
      message: `author galat hai. In me se ek likhein: ${authors.join(', ')}`
    }),
    tags: z.array(z.string()).default([]),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    draft: z.boolean().default(false)
  })
});

export const collections = { blog };
