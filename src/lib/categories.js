import fs from 'node:fs';
import path from 'node:path';
import site from '../data/site.json';

// Category ab FOLDER se banti hai: src/blogpost/post/<folder>/post.md
// Nayi folder banao -> category, menu, subject page sab apne aap ban jaate hain.
// site.json ke "categories" sirf preset hain (label/icon/description). Folder ka naam preset se mile to wahi use hota hai.
// Folder ke andar _category.json rakh kar label/icon/desc badal sakte hain.

export const POST_DIR = path.resolve(process.cwd(), 'src/blogpost/post');

export const norm = (s) => String(s ?? '').trim().toLowerCase().replace(/[\s_]+/g, '-');

const presets = site.categories || [];
const aliases = site.categoryAliases || {};

export function folderSlug(name) {
  const n = norm(name);
  if (presets.some((c) => c.slug === n)) return n;
  return aliases[n] || n;
}

// "my-new-subject" -> "My New Subject"  (Hindi naam jaisa hai waisa rehta hai)
export function prettyName(name) {
  return String(name)
    .replace(/^\d+[-_.\s]+/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\b[a-z]/g, (c) => c.toUpperCase())
    .trim();
}

function readMeta(dirName) {
  try {
    return JSON.parse(fs.readFileSync(path.join(POST_DIR, dirName, '_category.json'), 'utf-8'));
  } catch {
    return {};
  }
}

export function getCategories() {
  const found = new Map(); // slug -> [folder names]
  const add = (slug, dir) => {
    if (!found.has(slug)) found.set(slug, []);
    if (dir) found.get(slug).push(dir);
  };

  if (fs.existsSync(POST_DIR)) {
    for (const ent of fs.readdirSync(POST_DIR, { withFileTypes: true })) {
      if (ent.name.startsWith('_') || ent.name.startsWith('.')) continue;
      if (ent.isDirectory()) {
        add(folderSlug(ent.name), ent.name);
      } else if (/\.(md|markdown)$/i.test(ent.name)) {
        // folder ke bahar rakhi purani post: frontmatter ki category agar preset hai to wo category bhi rahe
        try {
          const head = fs.readFileSync(path.join(POST_DIR, ent.name), 'utf-8').slice(0, 2000);
          const m = head.match(/^category:\s*["']?([^"'\n]+)/m);
          if (m) {
            const n = norm(m[1]);
            const s = presets.some((c) => c.slug === n) ? n : aliases[n];
            if (s) add(s);
          }
        } catch {}
      }
    }
  }

  if (found.size === 0) return presets.map((c) => ({ ...c }));

  const list = [...found.entries()].map(([slug, dirs]) => {
    const preset = presets.find((c) => c.slug === slug) || {};
    const meta = dirs.length ? readMeta(dirs[0]) : {};
    const label = meta.label || preset.label || prettyName(dirs[0] || slug);
    return {
      slug,
      label,
      navLabel: meta.navLabel || preset.navLabel || label,
      title: meta.title || preset.title || label,
      icon: meta.icon || preset.icon || '📚',
      group: meta.group || preset.group || 'subject',
      desc: meta.desc || preset.desc || `${label} के लेसन, नोट्स और प्रैक्टिस प्रश्न क्रम से पढ़ें।`,
      order: Number.isFinite(meta.order) ? meta.order : presets.findIndex((c) => c.slug === slug)
    };
  });

  // preset wale pehle (site.json ke kram me), phir nayi folders naam ke kram me
  return list.sort((a, b) => {
    const ao = a.order < 0 ? 1e6 : a.order;
    const bo = b.order < 0 ? 1e6 : b.order;
    return ao - bo || a.slug.localeCompare(b.slug);
  });
}

// Menu apne aap: Home + subjects (+ exam updates); 6 se zyada ho to baaki "सभी विषय" me
export function getNav(max = 7) {
  const cats = getCategories();
  const ordered = [...cats.filter((c) => c.group === 'subject'), ...cats.filter((c) => c.group !== 'subject' && c.slug === 'exam-updates')];
  const shown = ordered.slice(0, max);
  const nav = [{ label: 'Home', href: '/' }, ...shown.map((c) => ({ label: c.navLabel, href: `/${c.slug}/` }))];
  if (ordered.length > max) nav.push({ label: 'सभी विषय', href: '/#subjects' });
  return nav;
}
