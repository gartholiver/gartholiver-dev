// Post-build assertions on dist/. Run with `npm run verify` after `npm run build`.
// Plain Node ESM: node:fs, node:path, node:url only.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DIST = path.join(ROOT, 'dist');
const POSTS_DIR = path.join(ROOT, 'src', 'content', 'posts');

const results = [];
const pass = (id, note = '') => {
  results.push({ id, ok: true });
  console.log(`PASS ${id}${note ? ` (${note})` : ''}`);
};
const fail = (id, message) => {
  results.push({ id, ok: false });
  console.log(`FAIL ${id}: ${message}`);
};
const skip = (id, why = '') => console.log(`SKIP ${id}${why ? ` (${why})` : ''}`);
/** Run a check; collect every failed assertion and report once. */
function check(id, fn) {
  const problems = [];
  let note = '';
  try {
    note = fn(problems) ?? '';
  } catch (err) {
    problems.push(`threw ${err instanceof Error ? err.message : String(err)}`);
  }
  if (problems.length > 0) fail(id, problems.join('; '));
  else pass(id, note);
}
const finish = () => {
  const failed = results.filter((r) => !r.ok).length;
  const passed = results.length - failed;
  console.log(`${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
};

const exists = (...p) => fs.existsSync(path.join(DIST, ...p));
const read = (...p) => fs.readFileSync(path.join(DIST, ...p), 'utf8');
const count = (haystack, needle) => haystack.split(needle).length - 1;
const countRe = (haystack, re) => (haystack.match(re) ?? []).length;
const stripTags = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<style[\s\S]*?<\/style>/g, '')
    .replace(/<[^>]*>/g, '');

function walk(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

if (!fs.existsSync(DIST)) {
  fail('V0', 'dist/ is missing. Run `npm run build` first.');
  finish();
}

// ---- source metadata -------------------------------------------------------
const configSrc = fs.readFileSync(path.join(ROOT, 'src', 'config.ts'), 'utf8');
const POSTS_PER_PAGE = Number(configSrc.match(/POSTS_PER_PAGE\s*=\s*(\d+)/)?.[1] ?? 12);
const SUBSCRIBE_ENABLED = configSrc.match(/SUBSCRIBE_ENABLED\s*=\s*(true|false)/)?.[1] === 'true';

const sources = fs
  .readdirSync(POSTS_DIR)
  .filter((f) => /\.(md|mdx)$/.test(f))
  .map((file) => {
    const raw = fs.readFileSync(path.join(POSTS_DIR, file), 'utf8');
    const fm = raw.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
    return {
      id: file.replace(/\.(md|mdx)$/, ''),
      type: fm.match(/^type:\s*['"]?(essay|note|code)/m)?.[1] ?? 'unknown',
      draft: /^draft:\s*true\b/m.test(fm),
      date: new Date(fm.match(/^date:\s*['"]?([^'"\n]+)/m)?.[1] ?? 0),
    };
  });
const published = sources.filter((p) => !p.draft);
const drafts = sources.filter((p) => p.draft);
const byType = (t) => published.filter((p) => p.type === t);
const hasSample = (id) => sources.some((p) => p.id === id);
const htmlFiles = walk(DIST).filter((f) => f.endsWith('.html'));
const allTextFiles = walk(DIST).filter((f) => /\.(html|css|js|xml|txt)$/.test(f));

// ---- V0 --------------------------------------------------------------------
check('V0', (p) => {
  const required = [
    'index.html', 'essays/index.html', 'notes/index.html', 'code/index.html', 'about/index.html',
    '404.html', 'rss.xml', 'sitemap-index.xml', 'sitemap-0.xml', 'og-default.png', 'robots.txt',
    ...published.map((x) => `posts/${x.id}/index.html`),
  ];
  for (const f of required) if (!exists(f)) p.push(`missing dist/${f}`);
});

// ---- V1 drafts -------------------------------------------------------------
check('V1', (p) => {
  for (const d of drafts) {
    if (exists('posts', d.id)) p.push(`dist/posts/${d.id}/ exists`);
    for (const f of allTextFiles.filter((x) => /\.(html|xml)$/.test(x))) {
      if (fs.readFileSync(f, 'utf8').includes(d.id)) p.push(`${path.relative(DIST, f)} mentions ${d.id}`);
    }
  }
  if (hasSample('sample-draft-hidden')) {
    for (const f of allTextFiles) {
      if (fs.readFileSync(f, 'utf8').includes('should never ship')) p.push(`${path.relative(DIST, f)} contains draft title`);
    }
  }
});

// ---- V2 google fonts -------------------------------------------------------
check('V2', (p) => {
  for (const f of allTextFiles) {
    const t = fs.readFileSync(f, 'utf8');
    if (t.includes('fonts.googleapis.com') || t.includes('fonts.gstatic.com')) p.push(`${path.relative(DIST, f)} references Google Fonts`);
  }
});

// ---- V3 filter pills -------------------------------------------------------
check('V3', (p) => {
  const pages = [['index.html', 'All'], ['essays/index.html', 'Essays'], ['notes/index.html', 'Notes'], ['code/index.html', 'Code']];
  for (const [file, label] of pages) {
    const html = read(file);
    const nav = html.match(/<nav aria-label="Filter posts"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
    if (!nav) { p.push(`${file}: filter nav not found`); continue; }
    const current = [...nav.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)]
      .filter((m) => /aria-current="page"/.test(m[1]))
      .map((m) => m[2].replace(/<[^>]*>/g, '').trim());
    if (current.length !== 1 || current[0] !== label) p.push(`${file}: expected one active "${label}", got [${current.join(', ')}]`);
  }
});

// ---- V4 type filtering -----------------------------------------------------
check('V4', (p) => {
  for (const [seg, type] of [['essays', 'essay'], ['notes', 'note'], ['code', 'code']]) {
    const html = read(seg, 'index.html');
    const types = [...html.matchAll(/data-type="(\w+)"/g)].map((m) => m[1]);
    const bad = types.filter((t) => t !== type);
    if (bad.length > 0) p.push(`/${seg}/ has other types: ${[...new Set(bad)].join(', ')}`);
    const want = Math.min(byType(type).length, POSTS_PER_PAGE);
    if (types.length !== want) p.push(`/${seg}/ has ${types.length} cards, expected ${want}`);
  }
});

// ---- V5 featured -----------------------------------------------------------
{
  const essays = byType('essay').sort((a, b) => b.date - a.date || a.id.localeCompare(b.id));
  if (essays.length === 0) {
    pass('V5', 'skipped, no essays');
  } else {
    check('V5', (p) => {
      const html = read('index.html');
      const featuredCount = countRe(html, /<article[^>]*card--featured/g);
      if (featuredCount !== 1) p.push(`expected 1 featured card, found ${featuredCount}`);
      const n = count(html, `data-post-id="${essays[0].id}"`);
      if (n !== 1) p.push(`expected 1 data-post-id="${essays[0].id}", found ${n}`);
    });
  }
}

// ---- V6 sample notes -------------------------------------------------------
if (hasSample('sample-note-untitled') && hasSample('sample-note-with-link')) {
  check('V6', (p) => {
    const html = read('index.html');
    if (!html.includes('Plain files, plain HTML, done.')) p.push('short note text missing from index.html');
    const more = count(html, 'Read the note');
    if (more !== 1) p.push(`expected 1 "Read the note", found ${more}`);
    const clamped = countRe(html, /class="[^"]*\bis-clamped\b/g);
    if (clamped !== 1) p.push(`expected 1 is-clamped, found ${clamped}`);
  });
} else skip('V6', 'sample notes not present');

// ---- V7 pagination ---------------------------------------------------------
check('V7', (p) => {
  const checkFeed = (label, total, dirParts, indexFile) => {
    const pages = Math.max(1, Math.ceil(total / POSTS_PER_PAGE));
    if (exists(...dirParts, 'page', '1')) p.push(`${label}: page/1 exists`);
    for (let n = 2; n <= pages; n++) {
      if (!exists(...dirParts, 'page', String(n), 'index.html')) p.push(`${label}: page/${n}/index.html missing`);
    }
    if (exists(...dirParts, 'page', String(pages + 1))) p.push(`${label}: page/${pages + 1} should not exist`);
    const hasLoad = read(indexFile).includes('Load older posts');
    if (hasLoad !== pages > 1) p.push(`${label}: "Load older posts" ${hasLoad ? 'present' : 'absent'} but pages=${pages}`);
  };
  const stream = published.length - (byType('essay').length > 0 ? 1 : 0);
  checkFeed('home', stream, [], 'index.html');
  for (const [seg, type] of [['essays', 'essay'], ['notes', 'note'], ['code', 'code']]) {
    checkFeed(seg, byType(type).length, [seg], path.join(seg, 'index.html'));
  }
});

// ---- V8 reading time -------------------------------------------------------
if (hasSample('sample-note-untitled') && hasSample('sample-essay-long')) {
  check('V8', (p) => {
    if (/min read/.test(read('posts', 'sample-note-untitled', 'index.html'))) p.push('note page shows reading time');
    if (!/\d+ min read/.test(read('posts', 'sample-essay-long', 'index.html'))) p.push('essay page lacks "N min read"');
  });
} else skip('V8', 'sample files not present');

// ---- V9 hidden h1 ----------------------------------------------------------
if (hasSample('sample-note-untitled')) {
  check('V9', (p) => {
    const html = read('posts', 'sample-note-untitled', 'index.html');
    const h1s = [...html.matchAll(/<h1\b([^>]*)>([\s\S]*?)<\/h1>/g)];
    if (h1s.length !== 1) { p.push(`expected 1 h1, found ${h1s.length}`); return; }
    const cls = h1s[0][1].match(/class="([^"]*)"/)?.[1] ?? '';
    if (!/\bsr-only\b/.test(cls)) p.push(`h1 class "${cls}" lacks sr-only`);
    const text = h1s[0][2].replace(/<[^>]*>/g, '').trim();
    if (text !== 'Tiny joy of the week: this whole site builds in under two…') p.push(`h1 text was "${text}"`);
  });
} else skip('V9', 'sample-note-untitled not present');

// ---- V10 RSS ---------------------------------------------------------------
check('V10', (p) => {
  const xml = read('rss.xml');
  const items = count(xml, '<item>');
  if (items !== published.length) p.push(`expected ${published.length} items, found ${items}`);
  if (hasSample('sample-note-untitled') && hasSample('sample-note-with-link')) {
    for (const t of ['Tiny joy of the week: this whole site builds in under two…', 'Reading Robin Sloan on home-cooked software again and it…']) {
      if (!xml.includes(t)) p.push(`missing fallback title "${t}"`);
    }
  } else skip('V10 note titles', 'sample notes not present');
  const content = count(xml, '<content:encoded>');
  if (content < byType('note').length) p.push(`expected >= ${byType('note').length} <content:encoded>, found ${content}`);
  for (const d of drafts) if (xml.includes(d.id)) p.push(`mentions draft ${d.id}`);
});

// ---- V11 sitemap -----------------------------------------------------------
check('V11', (p) => {
  const xml = read('sitemap-0.xml');
  if (hasSample('sample-essay-long') && !xml.includes('/posts/sample-essay-long/')) p.push('missing /posts/sample-essay-long/');
  if (xml.includes('draft')) p.push('contains "draft"');
  if (xml.includes('/404')) p.push('contains /404');
});

// ---- V12 placeholder brackets ----------------------------------------------
check('V12', (p) => {
  const re = /\[[A-Z][A-Z0-9 _:,.'’-]*\]/g;
  for (const f of htmlFiles) {
    const bad = (stripTags(fs.readFileSync(f, 'utf8')).match(re) ?? []).filter((m) => m !== '[YOUR BIO]');
    if (bad.length > 0) p.push(`${path.relative(DIST, f)}: ${[...new Set(bad)].join(', ')}`);
  }
});

// ---- V13 one h1 per page ---------------------------------------------------
check('V13', (p) => {
  for (const f of htmlFiles) {
    const n = countRe(fs.readFileSync(f, 'utf8'), /<h1[\s>]/g);
    if (n !== 1) p.push(`${path.relative(DIST, f)} has ${n} <h1>`);
  }
});

// ---- V14 JS budget ---------------------------------------------------------
check('V14', (p) => {
  const codePost = hasSample('sample-code-deploy') ? 'sample-code-deploy' : published.find((x) => x.type === 'code')?.id;
  if (!codePost) return 'skipped, no code post';
  const html = read('posts', codePost, 'index.html');
  if (html.includes('<astro-island')) p.push('<astro-island present');
  const importRes = [/(?:import|from)\s*["'](\.{0,2}\/[^"']+\.js)["']/g, /import\(\s*["'](\.{0,2}\/[^"']+\.js)["']\s*\)/g];
  const seen = new Map();
  const visit = (file) => {
    if (seen.has(file)) return;
    if (!fs.existsSync(file)) { p.push(`script not found: ${file}`); return; }
    const src = fs.readFileSync(file, 'utf8');
    seen.set(file, Buffer.byteLength(src));
    scanImports(src, path.dirname(file));
  };
  const scanImports = (src, dir) => {
    for (const re of importRes) {
      for (const m of src.matchAll(re)) {
        const spec = m[1];
        visit(spec.startsWith('/') ? path.join(DIST, spec) : path.resolve(dir, spec));
      }
    }
  };
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    const src = m[1].match(/\bsrc="([^"]+)"/)?.[1];
    if (src) {
      visit(path.join(DIST, src));
    } else if (/type="module"/.test(m[1])) {
      const label = `inline-script-${seen.size}`;
      seen.set(label, Buffer.byteLength(m[2]));
      scanImports(m[2], path.join(DIST, 'posts', codePost));
    }
  }
  let total = 0;
  for (const [file, bytes] of seen) {
    total += bytes;
    const name = file.startsWith(DIST) ? path.relative(DIST, file) : file;
    console.log(`  js ${name}: ${bytes} bytes`);
    if (/^ec\..*\.js$/.test(path.basename(file))) console.log(`WARN V14: Expressive Code emits its own script (${name})`);
  }
  console.log(`  js total: ${total} bytes (budget 60000)`);
  if (total > 60000) p.push(`JS total ${total} > 60000`);
  return `${total} bytes`;
});

// ---- V15 subscribe ---------------------------------------------------------
check('V15', (p) => {
  const html = read('index.html');
  const href = html.match(/<a\b[^>]*href="([^"]*)"[^>]*>\s*Subscribe\s*<\/a>/)?.[1];
  const hasBand = html.includes('id="subscribe"');
  if (SUBSCRIBE_ENABLED) {
    if (!hasBand) p.push('flag on but id="subscribe" missing');
    if (href !== '/#subscribe') p.push(`nav Subscribe href is ${href}, expected /#subscribe`);
  } else {
    if (hasBand) p.push('flag off but id="subscribe" present');
    if (href !== '/rss.xml') p.push(`nav Subscribe href is ${href}, expected /rss.xml`);
  }
  return `SUBSCRIBE_ENABLED=${SUBSCRIBE_ENABLED}`;
});

// ---- V16 code frames -------------------------------------------------------
check('V16', (p) => {
  const found = [];
  for (const id of ['sample-code-deploy', 'sample-essay-long'].filter(hasSample)) {
    const html = read('posts', id, 'index.html');
    const marker = html.includes('expressive-code') ? 'expressive-code' : html.includes('code-frame') ? 'code-frame' : null;
    if (!marker) p.push(`${id} has no code frame marker`);
    else found.push(`${id}:${marker}`);
  }
  return found.join(' ');
});

finish();
