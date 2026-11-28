// @ts-check
import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import mdx from '@astrojs/mdx';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // TODO: replace with the production domain once decided (CLAUDE.md §17).
  site: 'https://example.com',
  trailingSlash: 'never',
  build: { format: 'file' },
  i18n: {
    locales: ['ja', 'en'],
    defaultLocale: 'ja',
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false },
  },
  integrations: [preact({ compat: true }), mdx()],
  vite: { plugins: [tailwindcss()] },
});
