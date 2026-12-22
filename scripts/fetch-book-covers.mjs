/**
 * Download front covers for /library and store them with the site,
 * so visitors never load anything from a third party.
 *
 * Usage:
 *   node scripts/fetch-book-covers.mjs          (only books without a cover yet)
 *   node scripts/fetch-book-covers.mjs --all    (look every book up again; your photos are kept)
 *
 * Sources, in order:
 *   1. the book's Goodreads page: the exact edition you logged
 *   2. Open Library (ISBN, then title + author)
 * Your own photos (scripts/process-book-photos.mjs) always win and are never replaced.
 *
 * Covers the books read, being read, and the 10 newest on the to-read pile.
 * Writes public/library/covers/<id>.webp (480px wide) and, in src/data/book-covers.json,
 * { id: { src, aspect, colour, ink, spine? } } — aspect = width / height of the front.
 * In src/data/book-notes.json, `"cover": false` blocks a wrong match and
 * `"coverId": 1234` forces a specific Open Library cover id.
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import sharp from 'sharp';

const ALL = process.argv.includes('--all');
const UA = { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36' };
const COVERS = 'public/library/covers', OUT = 'src/data/book-covers.json';
mkdirSync(COVERS, { recursive: true });

const books = JSON.parse(readFileSync('src/data/books.json', 'utf8'));
const notes = JSON.parse(readFileSync('src/data/book-notes.json', 'utf8'));
const known = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : {};

const pile = books.filter(b => b.shelf === 'to-read').sort((a, b) => (b.dateAdded ?? '').localeCompare(a.dateAdded ?? '')).slice(0, 10);
const wanted = [...books.filter(b => b.shelf !== 'to-read'), ...pile].filter(b => !notes[b.id]?.hide);
const pause = ms => new Promise(r => setTimeout(r, ms));

const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim();
const sameTitle = (a, b) => { const x = norm(a), y = norm(b); return x && y && (x.startsWith(y) || y.startsWith(x)); };

async function fromGoodreads(b) {
  const res = await fetch(`https://www.goodreads.com/book/show/${b.id}`, { headers: UA });
  if (!res.ok) return null;
  const url = (await res.text()).match(/<meta property="og:image" content="([^"]+)"/)?.[1];
  return url && !/nophoto/i.test(url) ? url : null;
}

async function fromOpenLibrary(b) {
  const n = notes[b.id] ?? {};
  if (n.coverId) return `https://covers.openlibrary.org/b/id/${n.coverId}-L.jpg`;
  const title = n.title ?? b.title, author = (n.author ?? b.author).split(',')[0];
  const search = async params => {
    const q = new URLSearchParams({ ...params, fields: 'cover_i,title', limit: '5' });
    const res = await fetch(`https://openlibrary.org/search.json?${q}`, { headers: UA });
    return res.ok ? (await res.json()).docs ?? [] : [];
  };
  let hit = b.isbn ? (await search({ isbn: b.isbn })).find(d => d.cover_i) : null;
  hit ??= (await search({ title, author })).find(d => d.cover_i && sameTitle(d.title, title));
  return hit ? `https://covers.openlibrary.org/b/id/${hit.cover_i}-L.jpg` : null;
}

const hex = ({ r, g, b }) => '#' + [r, g, b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
export const luminance = ({ r, g, b }) => {
  const c = [r, g, b].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};

/** Save a front cover and return its entry, or null when the image is not a usable cover. */
export async function saveFront(input, id, src) {
  const img = sharp(input).rotate(); // honour EXIF orientation; output carries no metadata
  const meta = await img.metadata();
  const [w, h] = (meta.orientation ?? 1) >= 5 ? [meta.height, meta.width] : [meta.width, meta.height];
  // Open Library's 1px "no cover" image, or a wide "No image available" placeholder
  if (!w || w < 40 || h < w * 1.1) return null;
  await img.clone().resize({ width: 480, withoutEnlargement: true }).webp({ quality: 80 }).toFile(`${COVERS}/${id}.webp`);
  const { dominant } = await img.clone().stats();
  return { src, aspect: +(w / h).toFixed(3), colour: hex(dominant), ink: luminance(dominant) > 0.35 ? '#1f2533' : '#fbf7ee' };
}

// Run only when called directly (process-book-photos.mjs imports saveFront).
if (import.meta.url === `file:///${process.argv[1].replaceAll('\\', '/')}` || import.meta.url.endsWith(process.argv[1].replaceAll('\\', '/'))) {
  let added = 0;
  const missing = [];
  for (const b of wanted) {
    const prev = known[b.id];
    if (notes[b.id]?.cover === false) {
      if (prev?.src !== 'photo') { delete known[b.id]; rmSync(`${COVERS}/${b.id}.webp`, { force: true }); }
      continue;
    }
    if (prev && (!ALL || prev.src === 'photo')) continue;

    let entry = null;
    for (const [src, find] of [['goodreads', fromGoodreads], ['openlibrary', fromOpenLibrary]]) {
      const url = await find(b).catch(() => null);
      await pause(800); // be gentle with both sites
      if (!url) continue;
      const res = await fetch(url, { headers: UA }).catch(() => null);
      if (!res?.ok) continue;
      entry = await saveFront(Buffer.from(await res.arrayBuffer()), b.id, src).catch(() => null);
      if (entry) break;
    }
    if (entry) { known[b.id] = { ...entry, ...(prev?.spine && { spine: prev.spine, spineAspect: prev.spineAspect }) }; added++; }
    else missing.push(b.title);
  }
  writeFileSync(OUT, JSON.stringify(known, null, 1) + '\n');
  const by = s => Object.values(known).filter(c => c.src === s).length;
  console.log(`covers: ${Object.keys(known).length} stored (${added} new) — goodreads ${by('goodreads')}, open library ${by('openlibrary')}, your photos ${by('photo')}`);
  if (missing.length) console.log(`  still missing (${missing.length}): ` + missing.join(' | '));
}
