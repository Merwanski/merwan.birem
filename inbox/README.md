# Inbox — Drop Zone

Drop files here to publish content automatically. GitHub Actions picks them up, processes them with AI, and creates pages on your site.

## Papers (`inbox/papers/`)

Drop a **PDF** of a research paper.

**What happens:**
1. GitHub Actions detects the new file on push to `main`
2. Groq (free-tier LLM) extracts: title, authors, year, venue, the verbatim abstract, tags, DOI
3. A first-page preview and a key figure (largest embedded image) are rendered to `public/papers/thumbs/` and `public/papers/figures/`
4. A Markdown file is created in `src/content/papers/`, the PDF is copied to `public/papers/` and removed from the inbox
5. The site rebuilds and the paper is live at `/papers/<slug>`

**Already on the site?** If the PDF matches an existing paper (same file or same title), that entry's abstract, preview and figure are refreshed instead of creating a duplicate — hand-edited title, authors and venue are kept.

**Wrong figure picked?** Delete the `figure:` line from the paper's Markdown file (and the image in `public/papers/figures/`). To redo existing papers: `node scripts/backfill-paper-assets.mjs [slug ...]`.

**Naming tip:** You can name the PDF anything — the title is extracted from content, not filename.

---

## Travels (`inbox/travels/`)

Drop a **folder** named `YYYY-MM-DD-city-country` (e.g. `2024-08-15-kyoto-japan`) containing photos and, optionally, a `notes.md` with rough jotted notes.

**What happens:**
1. GitHub Actions detects the new folder on push to `main`
2. Coordinates come from photo GPS EXIF data, or a free OpenStreetMap geocode of the city/country if no photo has GPS
3. Photos are resized/compressed (and HEIC converted to JPEG) and copied to `public/travels/<slug>/`
4. Groq (free-tier LLM) writes a short narrative and tags from `notes.md` (or a minimal entry if none is provided)
5. A Markdown file is created in `src/content/travels/`, the raw upload folder is removed (optimized copies already live in `public/travels/`)
6. The site rebuilds and the trip is live at `/travels/<slug>`

---

---

## Books (`inbox/books/`) — processed on your computer, not by GitHub

Photos of your own books for /library: the **front** cover and the **spine**.
`NEEDED.md` (in that folder) lists every book with its Goodreads id and what is still missing.

1. Name each photo with the Goodreads id and `front` or `spine`, e.g. `11468377-spine.jpg`
2. Put them in `inbox/books/` and run `node scripts/process-book-photos.mjs`
3. Commit `public/library/`, `src/data/book-covers.json` and `inbox/books/NEEDED.md`

**Why locally?** Phone photos carry GPS, i.e. your home. This folder is git-ignored, so the originals never
reach GitHub; the script trims the margins, turns spines upright and writes images with no metadata.
A spine photo also sets that book's true thickness on the shelf.

## Conferences (`inbox/conferences/`)

_Coming soon_ — Drop 1-2 images + a `notes.txt` file describing the event.

---

## Milestones (`inbox/milestones/`)

_Coming soon_ — Drop a `milestone.txt` with: title, date, category, and a short description.

---

## Setup Required

Before automation works, add this secret to your GitHub repository (Settings → Secrets and variables → Actions):
- `GROQ_API_KEY` — your free Groq API key from console.groq.com/keys (used by both the papers and travels pipelines)
