import { defineConfig } from 'astro/config';

// Apna domain yahan daalein (canonical, sitemap aur schema ke liye)
export default defineConfig({
  site: 'https://example.com',
  trailingSlash: 'always',
  build: { format: 'directory' },
  compressHTML: true
});
