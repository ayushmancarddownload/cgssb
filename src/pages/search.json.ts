import posts from '../data/posts.json';

export function GET() {
  const out = posts.map(({ slug, title }) => ({ slug, title }));
  return new Response(JSON.stringify(out), { headers: { 'Content-Type': 'application/json' } });
}
