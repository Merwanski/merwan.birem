/**
 * Smoke test for the built site. Run after `npm run build`:
 *   node scripts/smoke-test.mjs          (or: npm test, which builds first)
 *
 * Static checks on dist/:
 *   - every page has the main nav with every entry from Layout.astro
 *   - every internal link, image and script resolves to a built file
 *   - no "undefined", "NaN" or "[object Object]" leaked into the HTML
 *   - /library matches src/data (book counts, no review fields in the data)
 * Browser checks (headless Chrome, skipped when Chrome is not installed):
 *   - at 1024/1280/1440 px the desktop nav is shown, on one line, with Library
 *   - at 390/800 px the menu button is shown instead
 *   - no page scrolls sideways at any width
 * Exits 1 when anything fails.
 */

import { readFileSync, readdirSync, existsSync, statSync, writeFileSync, rmSync } from 'node:fs';
import { join, extname } from 'node:path';
import { createServer } from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { tmpdir } from 'node:os';

const DIST = 'dist';
const BASE = '/merwan.birem/';
const failures = [];
const fail = (where, what) => failures.push(`${where}: ${what}`);

if (!existsSync(DIST)) { console.error('dist/ not found: run `npm run build` first.'); process.exit(1); }

// ── Pages ────────────────────────────────────────────────────────────────
const walk = dir => readdirSync(dir).flatMap(f => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
const pages = walk(DIST).filter(f => f.endsWith('.html') && !/google[0-9a-f]+\.html$/.test(f));
const urlOf = f => BASE + f.slice(DIST.length + 1).replaceAll('\\', '/').replace(/index\.html$/, '');

// Nav entries straight from the layout, so adding a page never needs a test edit.
const layout = readFileSync('src/layouts/Layout.astro', 'utf8');
const navBlock = layout.match(/const nav = \[([\s\S]*?)\];/)[1];
const navHrefs = [...navBlock.matchAll(/\$\{B\}([\w-]+)/g)].map(m => BASE + m[1]);
if (!navHrefs.includes(BASE + 'library')) fail('Layout.astro', 'Library missing from the nav');

const resolves = path => {
  const rel = decodeURIComponent(path.slice(BASE.length)).split(/[?#]/)[0];
  const p = join(DIST, rel);
  return existsSync(p) && (statSync(p).isFile() || existsSync(join(p, 'index.html'))) || existsSync(p + '.html');
};

const checkedLinks = new Set();
for (const file of pages) {
  const url = urlOf(file);
  const html = readFileSync(file, 'utf8');

  const navs = [...html.matchAll(/<nav aria-label="Main"[\s\S]*?<\/nav>/g)].map(m => m[0]);
  if (navs.length < 2) fail(url, `expected desktop + mobile nav, found ${navs.length}`);
  for (const nav of navs)
    for (const href of navHrefs)
      if (!nav.includes(`href="${href}"`)) fail(url, `nav lacks ${href}`);

  // Text content only: scripts and JSON-LD may legitimately contain these words.
  const text = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ');
  for (const bad of ['undefined', 'NaN', '[object Object]'])
    if (new RegExp(`(^|[^\\w])${bad.replace(/[[\]]/g, '\\$&')}([^\\w]|$)`).test(text)) fail(url, `rendered "${bad}"`);

  for (const [, attr] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    if (!attr.startsWith(BASE) || checkedLinks.has(attr)) continue;
    checkedLinks.add(attr);
    if (!resolves(attr)) fail(url, `broken internal link ${attr}`);
  }
}

// ── Key pages ────────────────────────────────────────────────────────────
for (const p of ['', 'now/', 'projects/', 'papers/', 'blog/', 'library/', 'milestones/', 'impossible-list/', 'travels/', 'contact/', '404.html'])
  if (!resolves(BASE + p) && p !== '404.html') fail('site', `missing page /${p}`);
const sitemap = walk(DIST).filter(f => /sitemap-\d+\.xml$/.test(f)).map(f => readFileSync(f, 'utf8')).join('');
if (!sitemap.includes('/library/')) fail('sitemap', '/library/ not listed');

// ── Library data ─────────────────────────────────────────────────────────
const books = JSON.parse(readFileSync('src/data/books.json', 'utf8'));
const notes = JSON.parse(readFileSync('src/data/book-notes.json', 'utf8'));
const PRIVATE = ['review', 'My Review', 'Private Notes', 'privateNotes', 'spoiler'];
for (const b of books) for (const k of Object.keys(b))
  if (PRIVATE.some(p => k.toLowerCase() === p.toLowerCase())) fail('books.json', `private field "${k}" on ${b.id}`);
for (const id of Object.keys(notes)) if (!id.startsWith('_') && !books.some(b => b.id === id))
  fail('book-notes.json', `id ${id} is not in books.json`);
const shown = books.filter(b => !notes[b.id]?.hide);
const libHtml = readFileSync(join(DIST, 'library', 'index.html'), 'utf8');
const readCount = shown.filter(b => b.shelf === 'read').length;
const spines = (libHtml.match(/class="spine[ "]/g) ?? []).length;
if (spines !== readCount) fail('/library', `${spines} spines on the shelf, expected ${readCount}`);
const cats = JSON.parse(readFileSync('src/data/book-categories.json', 'utf8'));
const shelfIds = new Set(cats.shelves.map(s => s.id));
for (const b of shown.filter(b => b.shelf !== 'to-read')) {
  const shelf = cats.books[b.id];
  if (!shelf) fail('book-categories.json', `"${b.title}" (${b.id}) is on no shelf`);
  else if (!shelfIds.has(shelf)) fail('book-categories.json', `"${b.title}" uses unknown shelf "${shelf}"`);
}
for (const s of cats.shelves) if (!libHtml.includes(`${s.label.replaceAll('&', '&amp;')}</span>`)) fail('/library', `shelf "${s.label}" not rendered`);
const covers = JSON.parse(readFileSync('src/data/book-covers.json', 'utf8'));
for (const [id, c] of Object.entries(covers)) {
  if (c.src && !existsSync(join(DIST, 'library', 'covers', `${id}.webp`))) fail('book-covers.json', `missing library/covers/${id}.webp`);
  if (c.spine && !existsSync(join(DIST, 'library', 'spines', `${id}.webp`))) fail('book-covers.json', `missing library/spines/${id}.webp`);
}
for (const id of ['stand', 'catalog']) if (!libHtml.includes(`id="${id}"`)) fail('/library', `#${id} missing`);
for (const [id, n] of Object.entries(notes)) {
  if (!n.summary) continue;
  if (!/^https:\/\/[\w.-]*medium\.com\//.test(n.summary.url)) fail('book-notes.json', `summary url for ${id} is not a Medium link`);
  if (n.summary.blog && !resolves(`${BASE}blog/${n.summary.blog}`)) fail('book-notes.json', `blog slug ${n.summary.blog} does not exist`);
}

const staticPages = pages.length;
console.log(`static: ${staticPages} pages, ${checkedLinks.size} internal links, ${books.length} books`);

// ── Browser checks ───────────────────────────────────────────────────────
const CHROME = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium-browser', '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].find(p => p && existsSync(p));

if (!CHROME) {
  console.log('browser: skipped (no Chrome found; set CHROME_PATH)');
} else {
  const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.json': 'application/json', '.woff2': 'font/woff2' };
  const server = createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]);
    if (!p.startsWith(BASE)) { res.writeHead(404).end(); return; }
    p = join(DIST, p.slice(BASE.length));
    if (existsSync(p) && statSync(p).isDirectory()) p = join(p, 'index.html');
    if (!existsSync(p)) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'content-type': TYPES[extname(p)] ?? 'application/octet-stream' }).end(readFileSync(p));
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const origin = `http://127.0.0.1:${server.address().port}`;

  const probePages = process.env.SMOKE_QUICK ? [''] : ['', 'now/', 'blog/', 'blog/resilience-engineering/', 'library/', 'papers/', 'projects/', 'travels/', 'milestones/', 'impossible-list/', 'contact/'];
  const widths = process.env.SMOKE_QUICK ? [1280] : [390, 800, 1024, 1280, 1440];
  const probe = join(DIST, '__smoke.html');
  writeFileSync(probe, `<!doctype html><body><pre id="out">running</pre><script>
const pages=${JSON.stringify(probePages)}, widths=${JSON.stringify(widths)}, B=${JSON.stringify(BASE)};
const results=[];
const load=(src,w)=>new Promise(r=>{const f=document.createElement('iframe');f.style.cssText='width:'+w+'px;height:900px;border:0';f.onload=()=>setTimeout(()=>r(f),150);f.src=src;document.body.append(f);});
(async()=>{for(const p of pages)for(const w of widths){
  const f=await load(B+p,w), d=f.contentDocument, v=f.contentWindow;
  const navs=[...d.querySelectorAll('nav[aria-label="Main"]')];
  const desk=navs.find(n=>!n.closest('details'));
  const shown=desk&&v.getComputedStyle(desk).display!=='none';
  const menu=d.querySelector('header details');
  const menuShown=menu&&v.getComputedStyle(menu).display!=='none';
  const links=desk?[...desk.querySelectorAll('a')]:[];
  const lineH=links[0]?parseFloat(v.getComputedStyle(links[0]).lineHeight)||20:20;
  const wrapped=links.filter(a=>a.getBoundingClientRect().height>lineH*1.5).map(a=>a.textContent.trim());
  const lib=links.find(a=>a.getAttribute('href')===B+'library');
  results.push({p,w,shown,menuShown,wrapped,
    navOverflow:desk?desk.scrollWidth>desk.clientWidth+1:false,
    libVisible:!!(lib&&lib.getBoundingClientRect().width>0),
    hScroll:d.documentElement.scrollWidth>w+1});
  f.remove();}
  document.getElementById('out').textContent=JSON.stringify(results);})();
</script>`);
  try {
    const { stdout: dom } = await promisify(execFile)(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', `--user-data-dir=${join(tmpdir(), 'smoke-chrome')}`, '--virtual-time-budget=60000', '--dump-dom', `${origin}${BASE}__smoke.html`],
      { encoding: 'utf8', timeout: 180000, maxBuffer: 1 << 24 });
    const json = dom.match(/<pre id="out">([\s\S]*?)<\/pre>/)?.[1];
    if (!json || json === 'running') fail('browser', 'probe did not finish');
    else {
      const rows = JSON.parse(json.replaceAll('&quot;', '"').replaceAll('&amp;', '&'));
      for (const r of rows) {
        const at = `${r.p ? '/' + r.p : '/'} @${r.w}px`;
        if (r.hScroll) fail(at, 'page scrolls sideways');
        if (r.w >= 1024) {
          if (!r.shown) fail(at, 'desktop nav hidden');
          else {
            if (!r.libVisible) fail(at, 'Library not visible in the nav');
            if (r.navOverflow) fail(at, 'nav overflows');
            if (r.wrapped.length) fail(at, `nav items wrap: ${r.wrapped.join(', ')}`);
          }
        } else if (!r.menuShown) fail(at, 'menu button hidden');
      }
      console.log(`browser: ${rows.length} page × width checks`);
    }
  } catch (e) {
    fail('browser', `Chrome failed: ${e.message.split('\n')[0]}`);
  } finally {
    rmSync(probe, { force: true });
    server.close();
  }
}

if (failures.length) {
  console.error(`\n✗ ${failures.length} problem(s):\n  ` + failures.join('\n  '));
  process.exit(1);
}
console.log('✓ smoke test passed');
