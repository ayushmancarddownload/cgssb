import { defineCollection } from 'astro:content';
import { postsLoader } from './lib/postsLoader';

// Koi schema / rok-tok nahi. Posts src/blogpost/post/ se lenient tareeke se padhi jaati hain.
const blog = defineCollection({
  loader: postsLoader({ dir: 'src/blogpost/post' })
});

export const collections = { blog };
