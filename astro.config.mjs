import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://uijig.com',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'never' },
});
