/**
 * Download book covers for /library from Open Library and store them with the site,
 * so visitors never load anything from a third party.
 *
 * Usage:
 *   node scripts/fetch-book-covers.mjs          (only books without a cover yet)
 *   node scripts/fetch-book-covers.mjs --all    (look every book up again)
 *
 * Covers the books read, being read, and the 10 newest on the to-read pile.
 * For each match it writes:
 *   public/library/covers/<id>.webp   front cover, 240px wide (shown when a book is picked)
 *   public/library/spines/<id>.webp   the cover's left edge as a 36x240 strip (the spine)
 *   src/data/book-covers.json         { id: { olid, colour, ink } }
 * In src/data/book-notes.json, `"cover": false` blocks a wrong match and
 * `"coverId": 1234` forces a specific Open Library cover id.
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import sharp from 'sharp';

const ALL = process.argv.includes('--all');
const UA = { 'user-agent': 'merwan.birem-site-build (github.com/Merwanski/merwan.birem)' };
const COVERS = 'public/library/covers', SPINES = 'public/library/spines', OUT = 'src/data/book-covers.json';
mkdirSync(COVERS, { recursive: true });
mkdirSync(SPINES, { recursive: true });

const books = JSON.parse(readFileSync('src/data/books.json', 'utf8'));
const notes = JSON.parse(readFileSync('src/data/book-notes.json', 'utf8'));
const known = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : {};

const pile = books.filter(b => b.shelf === 'to-read').sort((a, b) => (b.dateAdded ?? '').localeCompare(a.dateAdded ?? '')).slice(0, 10);
const wanted = [...books.filter(b => b.shelf !== 'to-read'), ...pile].filter(b => !notes[b.id]?.hide);

const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim();
const sameTitle = (a, b) => { const x = norm(a), y = norm(b); return x && y && (x.startsWith(y) || y.startsWith(x)); };

async function search(params) {
  const q = new URLSearchParams({ ...params, fields: 'cover_i,title,key', limit: '5' });
  const res = await fetch(`https://openlibrary.org/search.json?${q}`, { headers: UA });
  if (!res.ok) return [];
  return (await res.json()).docs ?? [];
}

async function findCover(b) {
  const n = notes[b.id] ?? {};
  if (n.coverId) return n.coverId;
  const title = n.title ?? b.title, author = (n.author ?? b.author).split(',')[0];
  if (b.isbn) {
    const hit = (await search({ isbn: b.isbn })).find(d => d.cover_i);
    if (hit) return hit.cover_i;
  }
  const hit = (await search({ title, author })).find(d => d.cover_i && sameTitle(d.title, title));
  return hit?.cover_i ?? null;
}

const hex = ({ r, g, b }) => '#' + [r, g, b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
const luminance = ({ r, g, b }) => {
  const c = [r, g, b].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};

let added = 0, missing = [];
for (const b of wanted) {
  if (notes[b.id]?.cover === false) {
    delete known[b.id];
    rmSync(`${COVERS}/${b.id}.webp`, { force: true });
    rmSync(`${SPINES}/${b.id}.webp`, { force: true });
    continue;
  }
  if (known[b.id] && !ALL) continue;
  const id = await findCover(b);
  if (!id) { missing.push(b.title); continue; }
  const res = await fetch(`https://covers.openlibrary.org/b/id/${id}-M.jpg`, { headers: UA });
  if (!res.ok) { missing.push(b.title); continue; }
  const img = sharp(Buffer.from(await res.arrayBuffer()));
  const meta = await img.metadata();
  // Open Library's 1px "no cover" image, or a wide placeholder ("No image available") instead of a portrait cover
  if (!meta.width || meta.width < 40 || meta.height < meta.width * 1.1) { missing.push(b.title); continue; }

  await img.clone().resize({ width: 240 }).webp({ quality: 78 }).toFile(`${COVERS}/${b.id}.webp`);
  // The left edge of a cover is usually plain colour or texture, which reads as a spine.
  const strip = img.clone().extract({ left: 0, top: 0, width: Math.max(8, Math.round(meta.width * 0.14)), height: meta.height });
  await strip.clone().resize({ width: 36, height: 240, fit: 'fill' }).webp({ quality: 70 }).toFile(`${SPINES}/${b.id}.webp`);

  const { channels } = await strip.clone().stats();
  const mean = { r: channels[0].mean, g: channels[1].mean, b: channels[2].mean };
  const { dominant } = await img.clone().stats();
  known[b.id] = {
    olid: id,
    colour: hex(dominant),
    ink: luminance(mean) > 0.35 ? '#1f2533' : '#fbf7ee', // title colour on the spine strip
  };
  added++;
}

writeFileSync(OUT, JSON.stringify(known, null, 1) + '\n');
console.log(`covers: ${Object.keys(known).length} stored (${added} new), ${missing.length} not found on Open Library`);
if (missing.length) console.log('  missing: ' + missing.join(' | '));
