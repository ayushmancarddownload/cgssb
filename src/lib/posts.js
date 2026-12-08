import { getCollection } from 'astro:content';
import site from '../data/site.json';
import team from '../data/team.json';
import { getCategories, folderSlug, prettyName, norm } from './categories.js';

// Homepage par ek page me kitni posts dikhein
export const POSTS_PER_PAGE = 12;

// src/blogpost/postimg/ ki saari images
const images = import.meta.glob('/src/blogpost/postimg/*.{jpg,jpeg,png,webp,avif,gif,JPG,JPEG,PNG,WEBP}', { eager: true });
const byName = {};
for (const [path, mod] of Object.entries(images)) {
  byName[path.split('/').pop().toLowerCase()] = mod.default;
}

const isUrl = (s) => typeof s === 'string' && /^https?:\/\//i.test(s.trim());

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

// Folder ke bahar rakhi post ke liye: frontmatter category -> maujooda category (alias/label se), warna fallback
function pickCategory(v, cats) {
  const slugs = cats.map((c) => c.slug);
  const n = norm(v);
  if (slugs.includes(n)) return n;
  const byLabel = cats.find((c) => norm(c.label) === n || norm(c.title) === n);
  if (byLabel) return byLabel.slug;
  const alias = site.categoryAliases?.[n];
  if (alias && slugs.includes(alias)) return alias;
  return slugs.includes(site.fallbackCategory) ? site.fallbackCategory : slugs[0];
}

// Lesson number: frontmatter `lesson: 3` ya title ke shuru ka "Lesson 3:", "Lession 3", "पाठ 3", "Class 3" se
const LESSON_RE = /^\s*(?:less?i?on|lecture|class|chapter|unit|पाठ|लेसन|क्लास|कक्षा|अध्याय)\s*[-:#.]?\s*(\d{1,3})\s*[-:.–—|)]*\s*/i;

function lessonInfo(d, title) {
  const fm = parseInt(d.lesson ?? d.class ?? d.part, 10);
  const m = title.match(LESSON_RE);
  const num = Number.isFinite(fm) ? fm : m ? parseInt(m[1], 10) : null;
  return { lesson: num, lessonTitle: m ? title.slice(m[0].length).trim() || title : title };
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
  const cats = getCategories();
  const today = new Date();
  return entries
    .map((e) => {
      const d = e.data || {};
      const slug = e.id;
      const date = toDate(d.date, today);
      const updated = toDate(d.updated, date);
      const draft = d.draft === true || String(d.draft).toLowerCase() === 'true';
      const image = typeof d.image === 'string' ? d.image.trim() : '';
      const title = String(d.title || '').trim() || firstHeading(e.body) || prettySlug(slug);
      const li = lessonInfo(d, title);
      const words = String(e.body || '').replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length;
      return {
        slug,
        draft,
        title,
        lesson: li.lesson,
        lessonTitle: li.lessonTitle,
        topic: String(d.topic || d.chapter || '').trim() || (d._subfolder ? prettyName(String(d._subfolder)) : ''),
        readMins: Math.max(1, Math.round(words / 180)),
        summary: String(d.summary || d.description || '').trim() || summaryFrom(e.body) || site.description,
        category: d._folder ? folderSlug(String(d._folder)) : pickCategory(d.category, cats),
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

// ---- Subject / lesson helpers ----

// Ek subject ke lessons: lesson number ke kram me (bina number wale iske baad, date se)
export function lessonsOf(posts, catSlug) {
  return posts
    .filter((p) => p.category === catSlug && p.lesson !== null)
    .sort((a, b) => a.lesson - b.lesson || a.date.localeCompare(b.date));
}

// Lesson ke alawa baaki posts (MCQ, practice set, notes) - nayi pehle
export function otherPostsOf(posts, catSlug) {
  return posts
    .filter((p) => p.category === catSlug && p.lesson === null)
    .sort((a, b) => b.date.localeCompare(a.date) || b.added - a.added);
}

// Lessons ko `topic:` ke hisab se group karta hai (topic na ho to ek hi group)
export function groupByTopic(lessons) {
  const groups = [];
  for (const l of lessons) {
    const name = l.topic || '';
    let g = groups.find((x) => x.name === name);
    if (!g) groups.push((g = { name, lessons: [] }));
    g.lessons.push(l);
  }
  return groups;
}

export function lessonNeighbours(posts, post) {
  if (post.lesson === null) return { prev: null, next: null };
  const list = lessonsOf(posts, post.category);
  const i = list.findIndex((p) => p.slug === post.slug);
  return { prev: list[i - 1] || null, next: list[i + 1] || null };
}

export function subjectStats(posts) {
  return getCategories().map((c) => {
    const lessons = lessonsOf(posts, c.slug);
    const others = otherPostsOf(posts, c.slug);
    return { ...c, lessons, others, total: lessons.length + others.length };
  });
}
