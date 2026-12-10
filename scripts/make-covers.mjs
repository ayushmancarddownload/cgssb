// Har post ke liye ALAG, asli AI image banata hai (Cloudflare Workers AI - FLUX schnell, free quota).
// Image src/blogpost/postimg/<post-slug>.jpg me save hoti hai -> site cover, og:image, schema sab apne aap use karte hain.
//
// Chalane ka tarika (laptop par, build me nahi):
//   node scripts/make-covers.mjs            -> jin posts ki image nahi hai, sirf unki banegi
//   node scripts/make-covers.mjs --dry      -> sirf prompt dikhayega (API call nahi)
//   node scripts/make-covers.mjs --force sandhi-hindi-vyakaran-complete-guide   -> us post ki image dobara
//   node scripts/make-covers.mjs --limit 20 -> ek baar me max 20
//
// GitHub par: repo Settings -> Secrets and variables -> Actions me CF_ACCOUNT_ID aur CF_API_TOKEN daal dein,
// phir har push par images apne aap ban kar repo me save ho jaayengi.
//
// Laptop par chalana ho to .env file (project root me, GitHub par push NA karein):
//   CF_ACCOUNT_ID=xxxxxxxx
//   CF_API_TOKEN=xxxxxxxx
//
// Behtar image chahiye to post ke frontmatter me apna English prompt likh dein:
//   imagePrompt: "two water drops merging into one big drop, symbolising joining of sounds"

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const POST_DIR = path.join(ROOT, 'src/blogpost/post');
const IMG_DIR = path.join(ROOT, 'src/blogpost/postimg');
const args = process.argv.slice(2);
const DRY = args.includes('--dry');
const force = args.includes('--force') ? args[args.indexOf('--force') + 1] : null;
const limit = args.includes('--limit') ? Number(args[args.indexOf('--limit') + 1]) : Infinity;

// ---------- .env padhna ----------
if (fs.existsSync(path.join(ROOT, '.env'))) {
  for (const line of fs.readFileSync(path.join(ROOT, '.env'), 'utf-8').split('\n')) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
const { CF_ACCOUNT_ID, CF_API_TOKEN } = process.env;

// Script ka version. Isse badhane par script ki banayi saari purani <slug>.jpg ek baar dobara banti hain.
// (Aapki apni image .png/.webp ya kisi aur naam se ho to use kabhi nahi chhuta.)
const VERSION = 2;
const LOG_FILE = path.join(IMG_DIR, '_covers.json');
const log = fs.existsSync(LOG_FILE) ? JSON.parse(fs.readFileSync(LOG_FILE, 'utf-8')) : {};

// ---------- har subject ka drishya (scene) ----------
const SCENES = {
  'hindi-grammar': 'an Indian student learning the Hindi language, open notebooks, ink pen, books and a warm study desk',
  cdp: 'child development and pedagogy, a caring teacher with young children learning and growing in a bright Indian classroom',
  'computer-awareness': 'computer technology, hardware components, a desktop computer and digital circuits',
  'exam-tips': 'a determined young Indian aspirant preparing for a competitive exam, focus, motivation and progress',
  maths: 'mathematics, geometric shapes, numbers-free graphs, rulers, compass and a calculator',
  reasoning: 'logical reasoning, puzzles, connected patterns, a maze and a lightbulb idea',
  gk: 'general knowledge of India and Chhattisgarh, landmarks, nature, culture and a globe',
  'exam-updates': 'government recruitment exam, an exam hall, admit card, calendar and a hopeful candidate',
};
const DEFAULT_SCENE = 'education and competitive exam preparation in India';

// ---------- har post ka alag andaaz ----------
const STYLES = [
  'flat vector illustration, clean shapes, subtle grain',
  'soft watercolor painting on textured paper',
  '3D clay render, soft studio lighting, rounded forms',
  'isometric illustration, crisp details',
  'layered paper-cut art with gentle shadows',
  'modern editorial illustration with bold gradients',
  'cinematic digital painting, depth of field',
  'minimal line art with a few bold colour accents',
];
const PALETTES = [
  'teal and saffron colours', 'deep blue and warm yellow', 'forest green and cream',
  'coral and navy', 'purple and gold', 'earthy brown and leaf green', 'sky blue and orange', 'maroon and soft pink',
];
const SHOTS = ['wide composition', 'close-up composition', 'top-down view', 'side view with empty space on one side'];

function hash(s) {
  let h = 2166136261;
  for (const ch of s) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return h;
}

// Bahut simple frontmatter reader (title, tags, image, imagePrompt, draft)
function front(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const fm = {};
  if (!m) return fm;
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^(\w+):\s*(.*)$/);
    if (!kv) continue;
    let v = kv[2].trim();
    if (v.startsWith('[')) v = [...v.matchAll(/["']([^"']+)["']/g)].map((x) => x[1]);
    else v = v.replace(/^["']|["']$/g, '');
    fm[kv[1]] = v;
  }
  return fm;
}

function hasImage(slug, image) {
  if (typeof image === 'string' && /^https?:\/\//i.test(image)) return true;
  const files = fs.existsSync(IMG_DIR) ? fs.readdirSync(IMG_DIR).map((f) => f.toLowerCase()) : [];
  // script ki banayi purani image -> naye version par dobara banegi
  if (files.includes(`${slug}.jpg`) && (log[slug] || 1) < VERSION) return false;
  if (typeof image === 'string' && image && files.includes(image.toLowerCase())) return true;
  return ['jpg', 'jpeg', 'png', 'webp', 'avif', 'gif'].some((e) => files.includes(`${slug}.${e}`));
}

function buildPrompt(slug, folder, fm) {
  const h = hash(slug + '|' + (fm.title || ''));
  const style = STYLES[h % STYLES.length];
  const pal = PALETTES[(h >>> 5) % PALETTES.length];
  const shot = SHOTS[(h >>> 10) % SHOTS.length];
  let subject = fm.imagePrompt;
  if (!subject) {
    const tags = Array.isArray(fm.tags) ? fm.tags.slice(0, 4).join(', ') : '';
    const NOISE = /\b(ctet|cdp|chapter|lesson|part\d*|post\d*|\d+|guide|complete|master|in|hindi|vyakaran|grammar|tricks)\b/g;
    const words = slug.replace(/-/g, ' ').replace(NOISE, ' ').replace(/\s+/g, ' ').trim() || slug.replace(/-/g, ' ');
    subject = `${SCENES[folder] || DEFAULT_SCENE}. Theme of the article: ${words}${tags ? ` (${tags})` : ''}`;
  }
  return {
    seed: h % 2147483647,
    prompt: `Blog cover illustration. ${subject}. ${style}, ${pal}, ${shot}, high quality, visually rich, ` +
      'absolutely no text, no letters, no words, no numbers, no captions, no watermark, no logo.',
  };
}

// Post padh kar topic ke hisaab se ek THOS drishya (scene) likhwata hai (Llama, Cloudflare free quota)
async function writeScene(fm) {
  const url = `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/ai/run/@cf/meta/llama-3.1-8b-instruct-fast`;
  const info = [
    `Title: ${fm.title || ''}`,
    `Summary: ${fm.summary || ''}`,
    Array.isArray(fm.tags) ? `Tags: ${fm.tags.join(', ')}` : '',
    fm.headings?.length ? `Sections: ${fm.headings.join(' | ')}` : '',
  ].filter(Boolean).join('\n');
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${CF_API_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      max_tokens: 160,
      messages: [
        { role: 'system', content:
          'You design cover images for an Indian exam-preparation blog. The article may be in Hindi. ' +
          'Read it and describe ONE concrete visual scene (40-70 words, English) that clearly shows THIS specific topic: ' +
          'real objects, actions, a clear visual metaphor or a simple labelled-free diagram-like composition. ' +
          'Use Indian context when people appear. Never ask for any text, letters, words, numbers, signs or real famous people. ' +
          'Do not mention art style or colours. Reply with the scene description only.' },
        { role: 'user', content: info },
      ],
    }),
  });
  const data = await res.json().catch(() => ({}));
  const txt = data?.result?.response;
  if (!res.ok || !txt) throw new Error(JSON.stringify(data.errors || data).slice(0, 200));
  return txt.replace(/["“”]/g, '').replace(/\s+/g, ' ').trim().slice(0, 600);
}

async function generate(prompt, seed) {
  const url = `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/ai/run/@cf/black-forest-labs/flux-1-schnell`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${CF_API_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, steps: 6 }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.result?.image) throw new Error(JSON.stringify(data.errors || data).slice(0, 300));
  return Buffer.from(data.result.image, 'base64');
}

// ---------- posts dhoondhna ----------
const jobs = [];
for (const dir of fs.readdirSync(POST_DIR, { withFileTypes: true })) {
  const folder = dir.isDirectory() ? dir.name : '';
  const files = dir.isDirectory()
    ? fs.readdirSync(path.join(POST_DIR, dir.name)).map((f) => path.join(POST_DIR, dir.name, f))
    : [path.join(POST_DIR, dir.name)];
  for (const file of files) {
    if (!/\.(md|markdown)$/i.test(file)) continue;
    const slug = path.basename(file).replace(/\.(md|markdown)$/i, '');
    const text = fs.readFileSync(file, 'utf-8');
    const fm = front(text);
    fm.headings = [...text.matchAll(/^#{2,3}\s+(.+)$/gm)].map((x) => x[1].replace(/[*_`#]/g, '').trim()).slice(0, 10);
    if (fm.draft === 'true') continue;
    if (force ? slug !== force : hasImage(slug, fm.image)) continue;
    jobs.push({ slug, folder, fm });
  }
}

if (!jobs.length) { console.log('Sab posts ki image pehle se hai. Kuch nahi karna.'); process.exit(0); }
if (!DRY && (!CF_ACCOUNT_ID || !CF_API_TOKEN)) {
  console.log('CF_ACCOUNT_ID / CF_API_TOKEN nahi mila, isliye AI image skip. (GitHub Secrets ya .env me daalein)');
  process.exit(0);
}

const sharp = DRY ? null : (await import('sharp')).default;
fs.mkdirSync(IMG_DIR, { recursive: true });
let done = 0;
for (const { slug, folder, fm } of jobs.slice(0, limit)) {
  if (!DRY && !fm.imagePrompt) {
    try { fm.imagePrompt = await writeScene(fm); }
    catch (e) { console.error(`(scene likhna fail, purana tarika use hoga) ${slug}: ${e.message}`); }
  }
  const { prompt, seed } = buildPrompt(slug, folder, fm);
  if (DRY) { console.log(`\n[${slug}]\n${prompt}`); continue; }
  try {
    const raw = await generate(prompt, seed);
    const out = path.join(IMG_DIR, `${slug}.jpg`);
    await sharp(raw).resize(1200, 675, { fit: 'cover' }).jpeg({ quality: 82, mozjpeg: true }).toFile(out);
    done++;
    log[slug] = VERSION;
    fs.writeFileSync(LOG_FILE, JSON.stringify(log, null, 2) + '\n');
    console.log(`✔ ${slug}.jpg  <-  ${prompt.slice(0, 160)}...`);
  } catch (e) {
    console.error(`✘ ${slug}: ${e.message}`);
    if (/limit|quota|429|exceeded/i.test(e.message)) { console.error('Aaj ka free quota khatam. Kal phir chalayein.'); break; }
  }
}
if (!DRY) console.log(`\n${done} nayi image bani. Ab git add + push karein.`);
