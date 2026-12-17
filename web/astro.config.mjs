// @ts-check
import {defineConfig} from 'astro/config'
import {loadEnv} from 'vite'
import sanity from '@sanity/astro'
import tailwindcss from '@tailwindcss/vite'
import sitemap from '@astrojs/sitemap'

// astro.config runs before Astro loads .env files, so read the PUBLIC_ vars with Vite's loadEnv.
const {PUBLIC_SANITY_PROJECT_ID, PUBLIC_SANITY_DATASET} = loadEnv(
  process.env.NODE_ENV ?? 'development',
  process.cwd(),
  '',
)

// https://astro.build/config
export default defineConfig({
  site: 'https://clicks4grow.com',
  // Set by `npm run build:new` for a subfolder deploy (e.g. /new). Root deploys leave it empty.
  base: process.env.SITE_BASE || '/',
  // Sitemap URLs end with a slash, e.g. /seo-services/local-seo/
  trailingSlash: 'always',
  integrations: [
    sitemap(),
    sanity({
      projectId: PUBLIC_SANITY_PROJECT_ID,
      dataset: PUBLIC_SANITY_DATASET,
      apiVersion: '2026-11-17',
      // Static build: read fresh content at build time rather than from the CDN cache.
      useCdn: false,
      // The Studio is standalone (../studio), so no studioBasePath here.
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
})
