# CGSSB jesa Astro site

## Chalane ke liye
```
npm install
npm run dev      # local preview
npm run build    # dist/ folder banta hai (deploy ke liye)
```

## Kya kahan badlein
- `astro.config.mjs` -> `site:` me apna domain daalein
- `public/robots.txt` -> sitemap URL me apna domain daalein
- `src/data/site.json` -> menu, quick links, footer, contact, WhatsApp link
- `src/blogpost/post/` -> har post ek `.md` file (neeche dekhein)
- `src/data/pages.json` -> About, Contact, Privacy jaise pages
- `src/styles/global.css` -> colors upar `:root` me hain

Category slugs: chhattisgarh-gk, recruitment, previous-year-question-papers,
current-affairs, admit-card, syllabus, mock-test

## Nayi post kaise dalein (sirf file daalni hai)
```
src/blogpost/
  post/      <- yahan  post-ka-naam.md  daalein
  postimg/   <- yahan  post-ka-naam.jpg  daalein (same naam = image khud judegi)
  TEMPLATE.txt   <- copy karne ke liye template
```
- Post ka URL file ke naam se banta hai: `cg-bharti-2026.md` -> `/cg-bharti-2026/`
- Md file ke upar frontmatter me `title`, `summary`, `date`, `category`, `author` likhein
- Post apne aap homepage, Latest Updates, FLASH ticker, category page, search aur sitemap me aa jaati hai
- Image post ke sabse upar (title ke niche) dikhti hai. Alag naam ki ho to frontmatter me `image: "file.jpg"`, ya seedha link `image: "https://site.com/photo.jpg"`; post ke beech me image: `![alt](../postimg/file.jpg)`
- `draft: true` likhne par post chhupi rehti hai
- `tags: ["cg vacancy"]` post ke neeche chip ban jaate hain; `updated: 2026-12-10` likhne par "Updated" tareekh dikhti hai
- Poori bharti post ka tayyar structure `src/blogpost/TEMPLATE.txt` me hai (dates table, pad table, yogyata, aayu, shulk, steps, links box)
- Important Links wala hara box: list ko `<div class="links-box">` aur `</div>` ke beech likhein (andar-bahar khali line zaroor rakhein)
- Phir `npm run build` (ya Git push) karein

## Pagination
- Homepage par ek page me 12 posts: `src/lib/posts.js` me `POSTS_PER_PAGE` badlein
- Page 2, 3... apne aap `/page/2/`, `/page/3/` par ban jaate hain

## Team photo
- `public/team/niraj-sidar.jpg`, `public/team/anita-sidar.jpg` (square ~500x500)
- Bio/education/expertise -> `src/data/team.json`

## AdSense
- Pages: About, Contact, Privacy, Disclaimer, Terms, Editorial Policy, DMCA -> `src/data/pages.json` (footer links `site.json` ke `footerLinks` me)
- AdSense approve hone par `src/data/site.json` me `"adsense": { "client": "ca-pub-XXXXXXXXXXXXXXXX" }` daalein (script apne aap judegi) aur `public/ads.txt` me apni line daalein

## Auto cover image
- Post me `image` na ho aur `postimg/` me bhi na mile, to post ke upar title, category aur date se rangeen cover apne aap banta hai (6 rang x 3 design, title ke hisaab se alag)
- Ye cover sirf post page par dikhta hai. WhatsApp/Google share preview me site ki default `og-image.png` aati hai; alag share image chahiye to `image:` dein

## Frontmatter me koi rok-tok nahi
- Koi bhi field na likho to chalega: title file ke naam se, date aaj ki, summary post ke shuru se, category `recruitment`, author Anita Sidar apne aap ban jaate hain
- Galat category/author likhne par bhi build error nahi aata
- Sirf ek cheez dhyan rakhein: title/summary me `:` ho to unhe double quotes me likhein (`title: "CGSSB: 1703 पद"`), warna YAML ki wajah se error aa sakta hai

## Post homepage par na dikhe to
- Homepage **date ke hisaab se** newest pehle dikhata hai. Post ki `date:` purani hogi to wo page 2 (`/page/2/`) par chali jaati hai. Naya post upar chahiye to `date:` aaj ki likhein (ya `date:` hata dein, tab file banane ka din liya jaata hai)
- File `src/blogpost/post/` ke andar hi honi chahiye, extension `.md`, aur naam `_` ya `.` se shuru na ho
- Frontmatter me galti ho tab bhi post skip nahi hoti (lenient parser)
- Dev server me nayi file apne aap pakad leta hai; static hosting par naya build zaroori hai
