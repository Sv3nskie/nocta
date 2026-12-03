// @ts-check
import { defineConfig } from 'astro/config';

// GitHub Pages serves this repo at https://<user>.github.io/nocta/ — `base` makes every link and asset path sub-path aware.
// Set BASE_PATH=/ (or remove `base`) when hosting at a domain root.
const base = process.env.BASE_PATH ?? '/nocta';

export default defineConfig({
  site: process.env.SITE_URL ?? 'https://sv3nskie.github.io',
  base,
  devToolbar: { enabled: false },
  vite: { build: { chunkSizeWarningLimit: 900 } },
});
