// One-off generator for public/og-default.png. Run with `npm run og`.
// Hex values mirror tokens.css (CSS variables can't be read here).
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#ffffff"/>
  <rect x="60" y="60" width="1080" height="510" rx="32" fill="#e4f8f5" stroke="#1a1a2e" stroke-width="4"/>
  <circle cx="150" cy="170" r="22" fill="#5ad1c4" stroke="#1a1a2e" stroke-width="5"/>
  <text x="192" y="186" font-family="Outfit, Helvetica, Arial, sans-serif" font-size="44" font-weight="700" fill="#1a1a2e">garth oliver</text>
  <text x="120" y="360" font-family="Outfit, Helvetica, Arial, sans-serif" font-size="64" font-weight="600" fill="#1a1a2e">Essays, notes and code.</text>
  <text x="120" y="440" font-family="Outfit, Helvetica, Arial, sans-serif" font-size="34" fill="#55566a">Building software, shipping with AI, and more.</text>
</svg>`;

const out = fileURLToPath(new URL('../public/og-default.png', import.meta.url));
await sharp(Buffer.from(svg)).png().toFile(out);
console.log(`wrote ${out}`);
