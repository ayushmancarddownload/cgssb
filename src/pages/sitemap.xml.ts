import posts from '../data/posts.json';
import pages from '../data/pages.json';
import site from '../data/site.json';

export function GET({ site: origin }: { site: URL }) {
  const base = origin.href.replace(/\/$/, '');
  const urls = [
    { loc: `${base}/`, date: undefined },
    ...site.categories.map((c) => ({ loc: `${base}/${c.slug}/`, date: undefined })),
    ...pages.map((p) => ({ loc: `${base}/${p.slug}/`, date: undefined })),
    ...posts.map((p) => ({ loc: `${base}/${p.slug}/`, date: p.date }))
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((u) => `<url><loc>${u.loc}</loc>${u.date ? `<lastmod>${u.date}</lastmod>` : ''}</url>`).join('\n') +
    `\n</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
}
