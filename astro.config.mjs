import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://exmppr.in',
  trailingSlash: 'always',
  build: { format: 'directory' },
  compressHTML: true
});
