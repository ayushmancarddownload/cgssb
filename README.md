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
- `src/data/posts.json` -> nayi post yahan add karein (`slug`, `category`, `date`, `title`, `summary`)
- `src/data/pages.json` -> About, Contact, Privacy jaise pages
- `src/styles/global.css` -> colors upar `:root` me hain

Category slugs: chhattisgarh-gk, recruitment, previous-year-question-papers,
current-affairs, admit-card, syllabus, mock-test

## Team photo aur naya post
- Team ki photo -> `public/team/` folder me `niraj-sidar.jpg`, `anita-sidar.jpg` rakhein (square, ~500x500)
- Team ka bio/education/expertise -> `src/data/team.json`
- Nayi post -> `src/data/posts.json` ke andar sabse upar naya object add karein:
  `{ "slug": "...", "category": "...", "date": "YYYY-MM-DD", "title": "...", "summary": "...", "author": "niraj-sidar" }`
  (`author` na likhein to Anita Sidar default hai)
