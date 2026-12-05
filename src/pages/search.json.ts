import { getPosts } from '../lib/posts.js';

export async function GET() {
  const posts = await getPosts();
  const out = posts.map(({ slug, title }) => ({ slug, title }));
  return new Response(JSON.stringify(out), { headers: { 'Content-Type': 'application/json' } });
}
