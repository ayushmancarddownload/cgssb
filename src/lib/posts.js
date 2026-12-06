import { getCollection } from 'astro:content';
import site from '../data/site.json';
import team from '../data/team.json';

// Homepage par ek page me kitni posts dikhein
export const POSTS_PER_PAGE = 12;

// src/blogpost/postimg/ ki saari images
const images = import.meta.glob('/src/blogpost/postimg/*.{jpg,jpeg,png,webp,avif,gif,JPG,JPEG,PNG,WEBP}', { eager: true });
const byName = {};
for (const [path, mod] of Object.entries(images)) {
  byName[path.split('/').pop().toLowerCase()] = mod.default;
}

const isUrl = (s) => typeof s === 'string' && /^https?:\/\//i.test(s.trim());
const norm = (s) => String(s ?? '').trim().toLowerCase().replace(/[\s_]+/g, '-');

function findCover(slug, image) {
  if (typeof image === 'string' && image.trim() && !isUrl(image)) {
    const hit = byName[image.trim().toLowerCase()];
    if (hit) return hit;
  }
  // image na likhi ho (ya na mili) to post ke naam wali image dhoondhta hai
  for (const ext of ['jpg', 'jpeg', 'png', 'webp', 'avif', 'gif']) {
    if (byName[`${slug}.${ext}`]) return byName[`${slug}.${ext}`];
  }
  return null;
}

function toDate(v, fallback) {
  if (v) {
    const d = v instanceof Date ? v : new Date(v);
    if (!isNaN(d)) return d;
  }
  return fallback;
}

function pickCategory(v) {
  const slugs = site.categories.map((c) => c.slug);
  const n = norm(v);
  if (slugs.includes(n)) return n;
  const byLabel = site.categories.find((c) => norm(c.label) === n || norm(c.title) === n);
  if (byLabel) return byLabel.slug;
  return slugs.includes('recruitment') ? 'recruitment' : slugs[0];
}

function pickAuthor(v) {
  const n = norm(v);
  const hit = team.find((m) => m.id === n || norm(m.name) === n);
  if (hit) return hit.id;
  return (team.find((m) => m.group === 'Authors') || team[0]).id;
}

function toTags(v) {
  if (Array.isArray(v)) return v.map((x) => String(x).trim()).filter(Boolean);
  if (typeof v === 'string') return v.split(',').map((x) => x.trim()).filter(Boolean);
  return [];
}

function prettySlug(slug) {
  return slug.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

function firstHeading(body = '') {
  const m = body.match(/^#{1,3}\s+(.+)$/m);
  return m ? m[1].trim() : '';
}

function summaryFrom(body = '') {
  const text = body
    .replace(/<[^>]*>/g, ' ')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`|\-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > 160 ? text.slice(0, 157).trim() + '...' : text;
}

export async function getPosts() {
  const entries = await getCollection('blog');
  const today = new Date();
  return entries
    .map((e) => {
      const d = e.data || {};
      const slug = e.id;
      const date = toDate(d.date, today);
      const updated = toDate(d.updated, date);
      const draft = d.draft === true || String(d.draft).toLowerCase() === 'true';
      const image = typeof d.image === 'string' ? d.image.trim() : '';
      return {
        slug,
        draft,
        title: String(d.title || '').trim() || firstHeading(e.body) || prettySlug(slug),
        summary: String(d.summary || d.description || '').trim() || summaryFrom(e.body) || site.description,
        category: pickCategory(d.category),
        author: pickAuthor(d.author),
        tags: toTags(d.tags),
        date: date.toISOString().slice(0, 10),
        updated: updated.toISOString().slice(0, 10),
        imageAlt: d.imageAlt ? String(d.imageAlt) : undefined,
        cover: findCover(slug, image),
        coverUrl: isUrl(image) ? image : null,
        added: Number(d._added) || 0,
        entry: e
      };
    })
    .filter((p) => !p.draft)
    .sort((a, b) => b.date.localeCompare(a.date) || b.added - a.added);
}
