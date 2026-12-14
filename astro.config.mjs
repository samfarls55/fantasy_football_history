import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import vercel from '@astrojs/vercel';

// Vercel sets VERCEL during its builds; everywhere else runs the standalone Node server.
// On Vercel, faces and headshots go through its image optimizer at the widths in src/history/artwork.ts.
// Sleeper's images say four hours; a month keeps each one to a single transformation.
export default defineConfig({
  output: 'server',
  adapter: process.env.VERCEL
    ? vercel({ imagesConfig: { sizes: [96, 128, 192], domains: ['sleepercdn.com'], formats: ['image/webp'], minimumCacheTTL: 2678400 } })
    : node({ mode: 'standalone' }),
  build: { inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
});
