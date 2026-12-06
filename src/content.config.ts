import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';

// Koi schema / rok-tok nahi: frontmatter me kuch bhi ho ya na ho, build error nahi aayega.
// Sab values src/lib/posts.js me saaf karke use hoti hain.
const blog = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/blogpost/post' })
});

export const collections = { blog };
