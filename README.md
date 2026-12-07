# exmppr - Subject-wise Exam Preparation (Astro)

Har subject ke lessons / classes Hindi me `.md` file ke roop me daalein. Site apne aap subject page, lesson list aur Pichhla/Agla button bana deti hai.

## Chalane ke liye
```
npm install
npm run dev      # local preview
npm run build    # dist/ folder banta hai (deploy ke liye)
```

## Subjects (categories)
`computer-awareness`, `hindi-grammar`, `cdp`, `gk`, `maths`, `reasoning` (+ `exam-updates`, `exam-tips`).
Naya subject chahiye to `src/data/site.json` ke `categories` me block jodein (slug, label, title, icon, group, desc) aur chahein to `nav` me menu link.
Purane category naam (`recruitment`, `chhattisgarh-gk`, `education` etc.) `categoryAliases` se naye subject me map hote hain.

## Naya lesson kaise dalein
1. `src/blogpost/post/` me `cdp-lesson-1.md` jaisi file banayein (file ka naam hi URL banta hai).
2. `src/blogpost/TEMPLATE.txt` ka lesson template copy karein.
3. Frontmatter me `category: cdp` aur title me `Lesson 1:` likhein. Lesson number title se ya `lesson: 1` se pakda jaata hai.
4. `topic: "इकाई 1: बाल विकास"` (optional) likhne par subject page par lessons topic ke neeche group hote hain.
5. Image (optional): `src/blogpost/postimg/` me usi naam se rakhein (`cdp-lesson-1.png`).
6. `npm run build` ya Git push.

Lesson ke alawa MCQ / practice set bhi usi category me daal sakte hain (title me `Lesson N` na likhein). Ye subject page par "प्रैक्टिस सेट और अन्य पोस्ट" me dikhte hain.

## Kya kahan badlein
- `astro.config.mjs` -> `site:` me apna domain
- `public/robots.txt` -> sitemap URL me apna domain
- `src/data/site.json` -> naam, tagline, hero text, menu, subjects, footer, contact, WhatsApp link
- `src/data/pages.json` -> About, Contact, Privacy jaise pages
- `src/styles/global.css` -> colors upar `:root` me

## Post ki frontmatter
`title`, `summary`, `date`, `category`, `author`, `lesson`, `topic`, `tags`, `updated`, `image`, `imageAlt`, `draft`. Koi bhi field na likho to chalega (title file/heading se, date aaj ki, category `gk`).
title/summary me `:` ho to double quotes me likhein.

## Important Links box / extra boxes
`<div class="links-box">`, `<div class="box box-info|warn|success|danger">` aur FAQ `<details class="faq">` ke liye TEMPLATE.txt dekhein (andar-bahar khali line zaroori).

## Pagination
Homepage par 12 posts per page: `src/lib/posts.js` me `POSTS_PER_PAGE`.

## Team photo
`public/team/niraj-sidar.jpg`, `public/team/anita-sidar.jpg` (square ~500x500). Bio -> `src/data/team.json`.

## AdSense
`src/data/site.json` me `"adsense": { "client": "ca-pub-XXXXXXXXXXXXXXXX" }` daalein aur `public/ads.txt` me line.
