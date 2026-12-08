import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// SITE_URL and BASE_PATH are set by the GitHub Actions workflow (from actions/configure-pages),
// so project pages, user pages and custom domains all get the right base path.
export default defineConfig({
  site: process.env.SITE_URL || 'https://lcfreak.github.io',
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
  integrations: [sitemap()],
  vite: { plugins: [tailwindcss()] },
});
