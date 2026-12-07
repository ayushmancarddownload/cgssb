import type { Loader } from 'astro/loaders';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Lenient loader: frontmatter me galti ho (quotes, colon, galat YAML) tab bhi post skip nahi hoti, error nahi aata.

const unquote = (s: string) => {
  s = s.trim();
  const m = s.match(/^(["'])([\s\S]*)\1$/);
  if (m) return m[1] === '"' ? m[2].replace(/\\"/g, '"') : m[2].replace(/''/g, "'");
  return s;
};

function parseValue(raw: string): unknown {
  const v = raw.trim();
  if (/^\[[\s\S]*\]$/.test(v)) {
    return v.slice(1, -1).split(',').map((x) => unquote(x)).filter(Boolean);
  }
  if (/^(true|false)$/i.test(v)) return v.toLowerCase() === 'true';
  return unquote(v);
}

export function parsePost(source: string): { data: Record<string, unknown>; body: string } {
  const text = source.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const m = text.match(/^\s*---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/);
  if (!m) return { data: {}, body: text };
  const data: Record<string, unknown> = {};
  let lastKey: string | null = null;
  for (const line of m[1].split('\n')) {
    if (!line.trim() || /^\s*#/.test(line)) continue;
    const kv = line.match(/^([A-Za-z_][\w-]*)\s*:\s*(.*)$/);
    if (kv) {
      lastKey = kv[1].toLowerCase();
      data[lastKey] = kv[2].trim() === '' ? [] : parseValue(kv[2]);
      continue;
    }
    const li = line.match(/^\s*-\s+(.*)$/);
    if (li && lastKey) {
      if (!Array.isArray(data[lastKey])) data[lastKey] = [];
      (data[lastKey] as unknown[]).push(unquote(li[1]));
    }
  }
  for (const k of Object.keys(data)) {
    if (Array.isArray(data[k]) && (data[k] as unknown[]).length === 0 && k !== 'tags') data[k] = '';
  }
  return { data, body: text.slice(m[0].length) };
}

const slugify = (name: string) =>
  name
    .normalize('NFC')
    .toLowerCase()
    .replace(/[\s_]+/g, '-')
    .replace(/[^\p{L}\p{N}\p{M}-]+/gu, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

export function postsLoader(options: { dir: string }): Loader {
  return {
    name: 'exmppr-posts',
    load: async ({ store, config, renderMarkdown, generateDigest, logger, watcher }) => {
      const root = fileURLToPath(config.root);
      const dir = path.resolve(root, options.dir);

      // post/ ke andar kisi bhi gehrai ke folder: pehla folder = category, doosra folder (agar ho) = topic
      const walk = (rel: string[] = []): { full: string; rel: string[] }[] => {
        const out: { full: string; rel: string[] }[] = [];
        for (const ent of fs.readdirSync(path.join(dir, ...rel), { withFileTypes: true })) {
          if (ent.name.startsWith('_') || ent.name.startsWith('.')) continue;
          if (ent.isDirectory()) out.push(...walk([...rel, ent.name]));
          else if (/\.(md|markdown)$/i.test(ent.name)) out.push({ full: path.join(dir, ...rel, ent.name), rel: [...rel, ent.name] });
        }
        return out;
      };

      const scan = async () => {
        store.clear();
        if (!fs.existsSync(dir)) return;
        const used = new Set<string>();
        for (const { full, rel } of walk()) {
          try {
            const file = rel[rel.length - 1];
            const folders = rel.slice(0, -1);
            const raw = fs.readFileSync(full, 'utf-8');
            const { data, body } = parsePost(raw);
            let id = slugify(file.replace(/\.(md|markdown)$/i, ''));
            if (!id) continue;
            // alag folders me same file naam ho to URL takrane na paaye
            if (used.has(id) && folders[0]) id = `${slugify(folders[0])}-${id}`;
            if (used.has(id)) continue;
            used.add(id);
            const mtime = fs.statSync(full).mtime;
            const d = data.date ? new Date(String(data.date)) : null;
            if (!d || isNaN(d.getTime())) data.date = mtime.toISOString().slice(0, 10);
            data._added = mtime.getTime();
            if (folders[0]) data._folder = folders[0];
            if (folders[1]) data._subfolder = folders[1];
            const rendered = await renderMarkdown(body, { fileURL: pathToFileURL(full) } as any);
            store.set({
              id,
              data,
              body,
              filePath: path.relative(root, full).split(path.sep).join('/'),
              digest: generateDigest(raw),
              rendered
            });
          } catch (err) {
            logger.warn(`Post "${rel.join('/')}" padhne me dikkat, skip kiya: ${(err as Error).message}`);
          }
        }
      };

      await scan();

      if (watcher) {
        watcher.add(dir);
        const onChange = async (p: string) => {
          if (path.resolve(p).startsWith(dir)) await scan();
        };
        watcher.on('add', onChange);
        watcher.on('change', onChange);
        watcher.on('unlink', onChange);
      }
    }
  };
}
