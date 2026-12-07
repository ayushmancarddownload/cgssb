import { getPosts } from '../lib/posts.js';
import pages from '../data/pages.json';
import { getCategories } from '../lib/categories.js';

export async function GET({ site: origin }: { site: URL }) {
  const posts = await getPosts();
  const base = origin.origin;
  const urls: { loc: string; date?: string }[] = [
    { loc: `${base}/` },
    ...getCategories().map((c) => ({ loc: `${base}/${c.slug}/` })),
    { loc: `${base}/editorial-team/` },
    ...pages.map((p) => ({ loc: `${base}/${p.slug}/` })),
    ...posts.map((p) => ({ loc: `${base}/${p.slug}/`, date: p.updated }))
  ];
  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((u) => `<url><loc>${u.loc}</loc>${u.date ? `<lastmod>${u.date}</lastmod>` : ''}</url>`).join('\n') +
    `\n</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
}
