/**
 * Turn a Goodreads library export into src/data/books.json for /library.
 *
 * Usage:
 *   node scripts/import-goodreads.mjs path/to/goodreads_library_export.csv
 *
 * Export it from Goodreads: My Books → Import and export → Export library.
 * The CSV itself is NOT committed: it holds your reviews and private notes.
 * Only the public fields below are written, so reviews never reach the site.
 * Title fixes, hidden entries and Medium summary links live in
 * src/data/book-notes.json, which this script never overwrites.
 */

import { readFileSync, writeFileSync } from 'node:fs';

const src = process.argv[2];
if (!src) {
  console.error('Usage: node scripts/import-goodreads.mjs <goodreads_library_export.csv>');
  process.exit(1);
}

// Minimal RFC 4180 parser: quoted fields, doubled quotes, newlines inside quotes.
function parseCsv(text) {
  const rows = [];
  let row = [], field = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows.filter(r => r.length > 1);
}

const [header, ...lines] = parseCsv(readFileSync(src, 'utf8').replace(/^﻿/, ''));
const col = name => header.indexOf(name);
const get = (r, name) => (r[col(name)] ?? '').trim();

const clean = s => s.replace(/[\u200e\u200f]/g, '').replace(/\s+/g, ' ').trim(); // also drop stray LTR/RTL marks
const isoDate = s => (s ? s.replaceAll('/', '-') : null);

// "Title: Subtitle (Series, #2)" → { title, subtitle, series }
function splitTitle(raw) {
  let t = clean(raw).replace(/\s+(Paperback|Hardcover|Kindle Edition)\s+[–-].*$/i, '');
  let series = null;
  const paren = t.match(/\s*\(([^()]*)\)\s*$/);
  if (paren) { series = paren[1]; t = t.slice(0, paren.index); }
  const [title, ...rest] = t.split(/:\s+/);
  return { title: clean(title), subtitle: rest.length ? clean(rest.join(': ')) : null, series };
}

const books = lines.map(r => {
  const { title, subtitle, series } = splitTitle(get(r, 'Title'));
  const rating = Number(get(r, 'My Rating')) || 0;
  return {
    id: get(r, 'Book Id'),
    title,
    subtitle,
    series,
    author: clean(get(r, 'Author')),
    isbn: get(r, 'ISBN13').replace(/[^0-9X]/g, '') || get(r, 'ISBN').replace(/[^0-9X]/g, '') || null,
    shelf: get(r, 'Exclusive Shelf'),        // read | currently-reading | to-read
    rating,                                  // 0 = not rated
    pages: Number(get(r, 'Number of Pages')) || null,
    binding: get(r, 'Binding') || null,       // Paperback, Hardcover, Mass Market Paperback... (sets the drawn size)
    year: Number(get(r, 'Original Publication Year') || get(r, 'Year Published')) || null,
    dateRead: isoDate(get(r, 'Date Read')),
    dateAdded: isoDate(get(r, 'Date Added')),
  };
}).filter(b => b.id && b.title);

writeFileSync('src/data/books.json', JSON.stringify(books, null, 1) + '\n');
const count = s => books.filter(b => b.shelf === s).length;
console.log(`books.json: ${books.length} books (${count('read')} read, ${count('currently-reading')} reading, ${count('to-read')} to read)`);
