import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  // GitHub Pages project site. On a custom domain, set site to the domain and
  // delete `base` — every internal link goes through url() in src/lib/site.ts,
  // so nothing else needs touching.
  site: 'https://umairjmanj.github.io',
  base: '/Portfolio-project',
  trailingSlash: 'always',
  integrations: [sitemap()],
  image: {
    // Retina-ready widths generated at build time for every <Image>/<Picture>.
    responsiveStyles: true,
    layout: 'constrained',
  },
  build: { inlineStylesheets: 'auto' },
  prefetch: { prefetchAll: true, defaultStrategy: 'viewport' },
});
