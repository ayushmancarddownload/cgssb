import { getCollection } from 'astro:content';

// src/blogpost/postimg/ ki saari images
const images = import.meta.glob('/src/blogpost/postimg/*.{jpg,jpeg,png,webp,avif,gif,JPG,JPEG,PNG,WEBP}', { eager: true });
const byName = {};
for (const [path, mod] of Object.entries(images)) {
  byName[path.split('/').pop().toLowerCase()] = mod.default;
}

function findCover(slug, image) {
  if (image && /^https?:\/\//i.test(image)) return null; // bahar ka link, neeche coverUrl me jaata hai
  if (image) {
    const hit = byName[image.toLowerCase()];
    if (!hit) throw new Error(`Post "${slug}": image "${image}" src/blogpost/postimg/ me nahi mili.`);
    return hit;
  }
  // image na likhi ho to post ke naam wali image khud dhoondh leta hai
  for (const ext of ['jpg', 'jpeg', 'png', 'webp', 'avif', 'gif']) {
    if (byName[`${slug}.${ext}`]) return byName[`${slug}.${ext}`];
  }
  return null;
}

// Homepage par ek page me kitni posts dikhein
export const POSTS_PER_PAGE = 12;

export async function getPosts() {
  const entries = await getCollection('blog', ({ data }) => !data.draft);
  return entries
    .map((e) => ({
      slug: e.id,
      title: e.data.title,
      summary: e.data.summary,
      category: e.data.category,
      author: e.data.author,
      tags: e.data.tags,
      date: e.data.date.toISOString().slice(0, 10),
      updated: (e.data.updated || e.data.date).toISOString().slice(0, 10),
      imageAlt: e.data.imageAlt,
      cover: findCover(e.id, e.data.image),
      coverUrl: e.data.image && /^https?:\/\//i.test(e.data.image) ? e.data.image : null,
      entry: e
    }))
    .sort((a, b) => b.date.localeCompare(a.date));
}
