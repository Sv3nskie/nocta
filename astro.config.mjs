// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import node from '@astrojs/node';
import keystatic from '@keystatic/astro';

// GitHub Pages serves the repo at https://<user>.github.io/nocta/, so CI builds use base '/nocta'.
// Locally the site runs at the root so the Keystatic admin lives at /keystatic.
const ci = !!process.env.CI;
const base = process.env.BASE_PATH ?? (ci ? '/nocta' : '/');

// Keystatic's admin needs server routes. It is only included outside CI; the Pages build stays fully static.
const cms = !ci && process.env.KEYSTATIC !== 'off';

export default defineConfig({
  site: process.env.SITE_URL ?? 'https://sv3nskie.github.io',
  base,
  devToolbar: { enabled: false },
  integrations: cms ? [react(), keystatic()] : [],
  adapter: cms ? node({ mode: 'standalone' }) : undefined,
  vite: { build: { chunkSizeWarningLimit: 900 } },
});
