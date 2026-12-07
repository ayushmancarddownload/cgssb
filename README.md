# exmppr - Subject-wise Exam Preparation (Astro)

Har subject ke lessons / classes Hindi me `.md` file ke roop me daalein. Site apne aap subject page, lesson list aur Pichhla/Agla button bana deti hai.

## Chalane ke liye
```
npm install
npm run dev      # local preview
npm run build    # dist/ folder banta hai (deploy ke liye)
```

## Subject = Folder (alag se category dalne ki zarurat nahi)
```
src/blogpost/post/
  computer-awareness/          <- folder ka naam = subject (category)
      lesson-1-computer-intro.md
      lesson-2-hardware.md
  hindi-grammar/
      lesson-1-parichay.md
  cdp/
      unit-1-bal-vikas/        <- (optional) subfolder = topic, subject page par group ban jaata hai
          lesson-1-vikas.md
  english-grammar/             <- nayi folder banate hi naya subject, menu, aur subject page ban jaata hai
```
- Post ki frontmatter me `category:` likhne ki zarurat nahi, folder hi category hai (folder aur frontmatter alag ho to folder jeet-ta hai).
- Naya subject = bas nayi folder banao aur usme `.md` daalo. Menu, homepage card, sidebar, footer, sitemap sab apne aap.
- Folder ka naam URL banta hai: `english-grammar` -> `/english-grammar/`. Hindi naam bhi chalta hai.
- Folder ka label/icon/description badalna ho to folder me `_category.json` rakhein:
  `{ "label": "English Grammar", "icon": "🔤", "desc": "English grammar ke lessons", "order": 7 }`
  (na rakhein to folder ke naam se label banta hai; `order` chhota = menu me pehle)
- Pehle se taiyaar folders: `computer-awareness`, `hindi-grammar`, `cdp`, `gk`, `maths`, `reasoning`, `exam-updates`, `exam-tips`.
  Inke label/icon `src/data/site.json` ke `categories` me hain. Jis subject ka folder hi nahi, wo site par dikhta nahi. Hatana ho to folder delete kar dein.
- Dev server (`npm run dev`) chalte me nayi folder dikhne ke liye ek baar restart kar lein.

## Naya lesson kaise dalein
1. Subject ki folder me `cdp-lesson-1.md` jaisi file banayein (file ka naam hi URL banta hai, poori site me alag hona chahiye).
2. `src/blogpost/TEMPLATE.txt` ka lesson template copy karein.
3. Title me `Lesson 1:` likhein. Lesson number title se ya `lesson: 1` se pakda jaata hai.
4. `topic: "इकाई 1: बाल विकास"` (optional) ya subfolder se lessons topic ke neeche group hote hain.
5. Image (optional): `src/blogpost/postimg/` me usi naam se rakhein (`cdp-lesson-1.png`).
6. `npm run build` ya Git push.

Lesson ke alawa MCQ / practice set bhi usi folder me daal sakte hain (title me `Lesson N` na likhein). Ye subject page par "प्रैक्टिस सेट और अन्य पोस्ट" me dikhte hain.

## Kya kahan badlein
- `astro.config.mjs` -> `site:` me apna domain
- `public/robots.txt` -> sitemap URL me apna domain
- `src/data/site.json` -> naam, tagline, hero text, subject presets, footer, contact, WhatsApp link (menu apne aap banta hai)
- `src/data/pages.json` -> About, Contact, Privacy jaise pages
- `src/styles/global.css` -> colors upar `:root` me

## Post ki frontmatter
`title`, `summary`, `date`, `author`, `lesson`, `topic`, `tags`, `updated`, `image`, `imageAlt`, `draft`. Koi bhi field na likho to chalega (title file/heading se, date aaj ki, folder ke hisaab se category).
title/summary me `:` ho to double quotes me likhein.

## Important Links box / extra boxes
`<div class="links-box">`, `<div class="box box-info|warn|success|danger">` aur FAQ `<details class="faq">` ke liye TEMPLATE.txt dekhein (andar-bahar khali line zaroori).

## Pagination
Homepage par 12 posts per page: `src/lib/posts.js` me `POSTS_PER_PAGE`.

## Team photo
`public/team/niraj-sidar.jpg`, `public/team/anita-sidar.jpg` (square ~500x500). Bio -> `src/data/team.json`.

## AdSense
`src/data/site.json` me `"adsense": { "client": "ca-pub-XXXXXXXXXXXXXXXX" }` daalein aur `public/ads.txt` me line.
