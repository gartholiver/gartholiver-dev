// @ts-check
import { defineConfig } from 'astro/config';
import { SITE_URL } from './src/config.ts';

export default defineConfig({
  site: SITE_URL,
  // Astro 7 defaults to 'jsx' whitespace rules; keep HTML whitespace semantics.
  compressHTML: true,
});
