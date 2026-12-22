# Handoff: merwan.birem site

_Last updated: 22 December 2026 (session closed: new /library page #43, nav fix + smoke test #45, study scene #46, drawn to scale with Goodreads covers and photo pipeline #47). Read this first in the next session._

## Goal

A personal brand, portfolio and **legacy site for my kids**, at https://merwanski.github.io/merwan.birem/. It should:

- be **up to date**: /now, CV, projects, papers, milestones;
- **stay up to date with little effort**, through inbox automations and a monthly health report;
- **look good**: Brittany Chiang-style layout, a warm cream light theme with Ecoriz blue accents (dark theme on the toggle), and no text-only pages.

## Where we are

### Done (2026-09-30 → 2026-10-05)

| Area | State |
|---|---|
| **Hosting** | GitHub Pages builds from GitHub Actions (the old Jekyll build is gone). Astro **7.3.5**, `npm audit` reports 0 vulnerabilities. |
| **Search** | Google Search Console verified (`public/googleb0670959a0301cae.html`; **keep this file**). |
| **Pipelines** | Papers and travels both run on **Groq** (`GROQ_API_KEY`; model `openai/gpt-oss-120b`). There is no Anthropic key. Both were tested end to end in CI. |
| **Papers** | 22 papers, each with its real abstract (from the PDF), a first-page preview and a key figure (18 of them). Re-uploading an existing PDF updates that paper instead of creating a duplicate. |
| **Projects** | Detail pages for ALARMM, ROBOCONS (2026–2029), QUALMA (demo video) and FROGS/CAD2GraspMonitor, stored as Markdown in `src/content/projects/`. The home page's Key projects read from the same files. |
| **/now** | Refreshed 2026-10-04 (ALARMM, ROBOCONS, 2027 EU proposals for Cluster 4 and Cluster 5, two personal projects). |
| **CV** | `public/cv/Merwan_Birem_CV.pdf`: keep this name and replace the file to update it. The old CV link had been broken since launch. |
| **Milestones** | 14 career and academic milestones, 2010 → 2026. Dates have a `precision` field (year/month/day). |
| **Impossible List** | 17 placeholder goals with an "under construction" banner. Only "publish a paper" is done. |
| **Design** | Ecoriz blues. **Since 2026-10-25: cream light theme is the default** (storage key `theme-v2`), and the toggle switches to dark. Brittany Chiang-style home page (fixed left column, section nav, scrolling cards). Hovering an item lights it up with a spotlight while the rest dims. Clearer section titles with an accent bar. Accessibility scores 100. |
| **Placeholders** | `src/components/Placeholder.astro` ("Under construction · will be updated soon") wherever content from you is missing. The home page photo box was removed on 2026-10-25 at Merwan's request. |
| **Upkeep** | `site-health.yml` opens a **health report issue on the 1st of each month**. The README describes the upkeep routine. |

### Open issues

| # | What | Who |
|---|---|---|
| #15 | November health report: sitemap resubmitted with the full URL on 2026-11-29, still "Couldn't fetch" right after. Recheck in a few days; if it still fails, use URL Inspection → Test live URL | Merwan |
| **#13** | Content for the placeholders: profile photo, ALARMM results video and images, ROBOCONS prototype images, milestone photos, project details | **Merwan** |
| #6 | Design system leftovers: self-hosted fonts, `DESIGN.md` | Claude |
| #4 | Travels backlog 2011 → today. Up to 2011-12 now (19 trips, 7 countries) | Merwan |
| #3 | Reminders: personal and family milestones, replacing the placeholder Impossible List goals with your own, checking approximate dates | Merwan |
| #8 | Roadmap: conferences pipeline, email-to-inbox, translations (FR/NL/AR), custom domain | Later |

## Next session: plan

**Start here (next session, agreed 2026-12-22):**
0. **Library follow-ups** (all #43–#47 merged, deploy green, live /library checked: 70 spines, covers served):
   - Has Merwan sent the Medium links for **Book's Resume n°1, 2, 6, 8, 10–14**? Add each to `src/data/book-notes.json` (`summary: { no, url }`, keyed by Goodreads Book Id) → ribbon + lesson card.
   - Has Merwan dropped **book photos** in `inbox/books/` (local, git-ignored)? Run `node scripts/process-book-photos.mjs`, check the result on /library, commit `public/library/`, `src/data/book-covers.json`, `inbox/books/NEEDED.md`. Never commit the originals (GPS).
   - New Goodreads export? `node scripts/import-goodreads.mjs <csv>` → `node scripts/fetch-book-covers.mjs` → shelve new read books in `src/data/book-categories.json` → `npm test`.
   - PR **#44** "Investigate Search Console sitemap status" is open (opened 2026-12-21, not from this session): ask Merwan what it is for before touching it.
   - `.impeccable/config.json` (local, uncommitted) holds a design-hook ignore for the library page's book-binding shadow; Merwan to keep or delete.
1. Are **PRs #37** (blog duplicate + #216), **#38** (/now December) and **#39** (GPoS + EMDAS pages) merged and the deploy green (`gh run list -w deploy.yml -L 1`)? If not, ask Merwan to merge. Open #39's pages on the live site and check the two YouTube embeds and the archived Flanders Make links.
2. Open points from #39 for Merwan: GPoS dates (public page 1 Sep 2013 – 1 Mar 2016 vs his profile 1 Nov 2013 – 30 Apr 2016; page shows "2013 – 2016"); Wireless Community talk link returned 503 on 2026-12-20, recheck; role wording OK?
3. **Blind Spot Detection** (last of the first three projects): Merwan drops its profile in `inbox/projects/`. Then the next batch from the projects plan below.
4. January health report (opens 1 Jan): sitemap "Success"? Lighthouse on the trip pages and the new project pages (target ≥ 90).

**How GPoS / EMDAS were done (2026-12-20, repeat for the next projects):** Merwan dropped one `<NAME>_website_project_profile.docx` per project in `inbox/projects/` (git-ignored; written from internal reports). Claude extracted the text, then wrote the page from **public sources only** plus Merwan's role: archived Flanders Make project pages (web.archive.org; the live pages are gone), Flanders Make YouTube videos (found in the archived pages; embedded via `youtube:`), papers whose acknowledgement names the project (figure + `papers:`), TML/UGent pages. **Left out:** internal budget / DOC / person-month figures, report and file names, deliverable numbers, emails, colleague names, partners not listed publicly, IP/code hand-over, anything marked confidential, and the Copilot concept images in the profiles (AI people; invented hardware). GPoS and EMDAS were Flemish projects (Flanders Make / IWT ICON), so no EU call links; EU call links (Funding & Tenders topic pages) belong on /now for the running proposals.

### 1. Improvements from #14 (agreed 2026-10-05)
1. ~~**Maps back to the light style**~~: done 2026-10-18 (`5dd6c85`).
2. ~~**Milestones timeline**~~: done 2026-10-18, in `src/components/MilestoneTimeline.astro`. Since 2026-10-25 each milestone is a **teardrop pin** in its category colour, placed above or below the line (alternating, and stacking outwards only when neighbours collide), with a stem to its date. The pin's content comes from the milestone's `icon` field: `flag:xx` (`public/flags/`, flag-icons, MIT; dz, fr, be, eu so far), `icon:paper|degree|globe|rocket|factory`, `text:FM`, or `logo:file.svg` (`public/milestones/logos/`, folder not created yet). **Institut Pascal (`2011-started-phd`, IP) and Flanders Make (`2018-joined-flanders-make`, `2022-project-leader`, FM) still show initials until logo files are added.** Merwan either drops the files in or gives permission to fetch the official ones.
3. ~~**Impossible List "memento mori" side panel**~~: done in `src/components/MementoMori.astro`. **Merwan chose to show age 38 in 2026** (`AGE_IN_2026`): weeks lived, weeks left to 80 and to 100, kept current in the browser. It also has a Seneca quote and a visitor PDF generator (jspdf, loaded only on click, so the visitor's date stays in their browser). **Rule: never write the birth year or date anywhere (site, repo, issues, commits).** Not done: an average life-expectancy figure (needs a verified source).
4. ~~**Travels visited-countries panel**~~: done 2026-12-03 as "In the order I first went" beside the Travels map (#27).

### 1b. Small follow-ups (offered, not started)
- Company logos on the timeline (see 2 above).
- ~~Travels emoji flags~~: done 2026-11-29. `src/components/Flag.astro` turns the trip's `flag` emoji into its ISO code and shows `public/flags/<code>.svg`. The **full flag-icons 7.6.0 1x1 set** (271 countries) is vendored, so new trips need nothing.

### 2. Quick checks at the start
- [x] Dependabot (2026-10-18): `npm audit fix` bumped source-map-js, and 30 stale alerts were dismissed after checking installed versions with `npm ls`. Only **#32 http-cache-semantics** is still open: it has no patch, the advisory says "through 4.2.0" and we have 4.3.0. Dismiss it as "inaccurate" if it's still there (the advisory has since been withdrawn).
- [x] **Dependabot (2026-11-20)**: astro 7.3.5 → 7.4.13, `npm audit` reports 0 vulnerabilities. The vite, devalue and zod alerts were stale (the lockfile already had patched versions). If any of them is still open after merging, dismiss it as "inaccurate".
- [x] Leftover `.claude/worktrees` folder: gone (checked 2026-11-29).
- [x] **2026-11-29**: November health report (#15) all green. 13 stale Dependabot alerts dismissed as "inaccurate" (lockfile: astro 7.4.13, vite 8.3.x, zod 4.6.7, devalue 6.0.3). 8 merged branches deleted (local and remote).
- [x] **2026-12-03: Merwan removed the 3 entries and submitted the full sitemap URL.** Confirm "Success" on the January health report. Was: **Search Console sitemaps show "Couldn't fetch"** (screenshot on #15): the 3 entries were submitted as `/sitemap-index.xml`, `/projects` and `/`, which resolve to the domain root (`merwanski.github.io/sitemap-index.xml` = 404). Merwan removes the 3 entries and submits the full URL `https://merwanski.github.io/merwan.birem/sitemap-index.xml`. Check status on the next health report.
- [ ] Read the latest health report issue (label `health`); the December one opens on 1 Dec and will likely flag trip freshness (last trip added 30 Sep, target ≤ 60 d).

### 3. If Merwan has provided content (#13)
Swap the placeholders for the real files: put media in `public/projects/<id>/`, add them to `gallery` or `youtube`, and remove the matching `pending` entry in `src/content/projects/<id>.md`.

## Design refresh (2026-12-03, #27 and #28, PR #33)

Two prototypes were built for each page and Merwan picked one:

- **Travels** (`src/pages/travels/index.astro`, wide layout): a Leaflet map with visited countries shaded by trip count (`src/components/travels/TravelOverviewMap.astro`; Natural Earth outlines from `world-atlas`, built at compile time, no API key). Beside it, "In the order I first went": countries in first-visit order with first year and trip count. Click a country (list or map) to filter. Below: a photo wall (best 2 photos per trip) with year filters. **No dashed route lines** (Merwan asked to drop them). Pins rounded to 2 decimals. Shared data in `src/lib/travels.ts`.
- Trips can carry `journey: "<name>"` + `stop: <n>` (the Dec 2011 road trip uses them). Only the photo-wall caption shows the journey for now.
- **Milestones** (`src/components/MilestoneTimeline.astro`, `src/lib/milestones.ts`): horizontal swimlanes. **Education** (category `academic`) and **Career** (`professional`) get big pins with their labels always visible. Milestones with `type: achievement` (papers, project starts, tech transfers, site launch) are small icons on a **Highlights** track, with labels on hover/focus and compact rows in the list. Spacing is not strictly by date, so nothing overlaps. Tinted bands mark life chapters (`ERAS` in `src/lib/milestones.ts`: Algeria, Clermont-Ferrand, Flanders' DRIVE, Flanders Make). It scrolls sideways and opens with the latest step in view. There is no personal lane (Merwan: the move to France was for studies, so it is now `academic`). Other categories fall back to the Highlights track.
- Pin badges are shared in `src/components/milestones/Badge.astro`.
- **Trip pages** (`src/pages/travels/[slug].astro`, PR #34): hero photo + grid, full-screen viewer (native `<dialog>`: arrow keys, swipe, Esc, counter, preloads neighbours), previous/next trip cards in date order (journey stops follow `stop`), "Stop n of 7" badge, map pin rounded to 2 decimals. #27 is fully done.
- Not checked yet: Lighthouse on the new pages (the health report on 1 Jan will show it; target ≥ 90).

## Projects plan (agreed 2026-12-03)

2–3 projects a month, oldest first (batches A–D below, reordered by year). For each project Merwan drops `inbox/projects/<year>-<name>/` with:
- `proposal.pdf`: **stays local**. `inbox/projects/` is git-ignored, because proposals are confidential (budgets, partners, unpublished ideas).
- `notes.md`: Merwan's role and what was done.
- `links.txt`: public dissemination (CORDIS, Flanders Make pages, news, papers).

Claude reads them in the session (**not** through the Groq pipeline, so confidential text is not sent to a free-tier API). The page uses only high-level facts, Merwan's notes and public sources, and the public sources become its links. Merwan reviews the PR.

## Session log

- **2026-12-22**: /library **drawn to scale** (Merwan: books looked too big next to the desk; wants real fronts and spines). Everything in cm via container units (`--cm`): bookcase 100×147 cm (4 × 34 cm compartments), desk 120×75 cm, lamp 46 cm; book height from Goodreads binding, thickness from pages, or the ratio of a spine photo; `size: {h, t}` in book-notes overrides. Fronts now from **Goodreads first** (exact edition logged; 79 of 83), Open Library fallback (`scripts/fetch-book-covers.mjs`). Fake cover-edge spines removed. **Spines only from Merwan's photos**: `inbox/books/` (git-ignored: GPS) → `node scripts/process-book-photos.mjs` (trim, upright, no metadata; tested with GPS-tagged photos) → commit outputs; `inbox/books/NEEDED.md` is the checklist (4 fronts missing). Google Books API is quota-blocked without a key.
- **2026-12-21 (later)**: Library nav "missing" = nav wrapping on narrow pages; header now always wide, PR #45 adds `npm test` (`scripts/smoke-test.mjs`: static checks + headless Chrome at 5 widths), run on every PR and before deploy. **/library redesigned as a study** (Merwan chose: cover-coloured spines, study/office scene, 7 shelves): spines are the real cover's left edge (`scripts/fetch-book-covers.mjs`, Open Library, stored in `public/library/`; 51 of 83 found, `"cover": false` in book-notes blocks a bad match), shelves in `src/data/book-categories.json`, picked book shown on a stand on the desk, to-read pile (7 newest) under the desk. After a new Goodreads import: run the importer, then `node scripts/fetch-book-covers.mjs`, then shelve new read books in book-categories.json (the smoke test fails on unshelved books).
- **2026-12-21**: new **/library** page (nav + home "Explore"): bookshelf of everything read (spines from Goodreads, ribbon = written summary), "Reading now", the to-read pile (10 latest + filterable list) and "Lessons learned" cards linking the Book's Resume summaries. Merwan chose: show all books (religious ones included), ratings yes, reviews never. **Update**: export from Goodreads, `node scripts/import-goodreads.mjs <csv>` (writes `src/data/books.json`; never commit the CSV, it is git-ignored). Summary links, title fixes and hidden entries live in `src/data/book-notes.json` keyed by Goodreads Book Id. Only 7 summaries were findable (n°3, 4, 5, 7, 9, 15 + Elon Musk notes); Medium blocks listing older posts, so **ask Merwan for the links to n°1, 2, 6, 8, 10–14**. Desktop nav now switches to the menu below `lg` (9 items wrapped at `md`).
- **2026-12-19 → 12-20**: PRs #34–#36 merged by Merwan. /blog showed the anomaly post twice (empty `medium_url`, and the Medium title is a shortened site title): both posts now have `medium_url`, and the title fallback matches a Medium title that is a prefix of the site title, PR #37. Model compression is article **#216** (not #219; slug `219-model-compression` kept, it is live), date 2026-12-19. /now refreshed (ALARMM mid-term UGM, ROBOCONS GA3, two CL4 2027 calls with Funding & Tenders links), PR #38. GPoS + EMDAS project pages, PR #39. `inbox/milestones/` emptied by Merwan. #216 social pack built in content-studio (see its TRACKER).
- **2026-12-02 → 12-06**: fixed article 214 shown twice on /blog (empty `medium_url` + the Medium sync; the page now also matches on title), PR #31. Travels + Milestones redesign from prototypes, PR #33 (closes #27/#28). Trip pages, PR #34. Search Console sitemap resubmitted by Merwan. Projects plan agreed.
- Tooling notes: auto mode blocks `gh pr merge` and local Lighthouse runs, so Merwan merges the PRs and Lighthouse waits for the health report. The background preview server can be stopped when memory is low; for screenshots, serve `dist/` with a short Node script instead of leaving a server running.
- Writing a new blog article? Fill in `medium_url` once it is on Medium (the cause of the duplicate).

## Roadmap: one element per session (agreed 2026-11-20)

Merwan provides **one element per session**; Claude finishes it end to end (build, check, PR). Tick the row and move to the next. Order: quick wins first, then the items that need the most thinking.

| # | Session | Merwan provides | Claude does | Status |
|---|---|---|---|---|
| 1 | **Housekeeping** | Run `! rm -rf .claude/worktrees` | Read the latest `health` issue, act on it, close stale Dependabot alerts | [x] 2026-11-29 |
| 2 | **Flags fix** | Nothing | Travels use the SVG flags in `public/flags/` instead of emoji (Windows shows two letters) | [x] 2026-11-29 |
| 3 | **Logos** | Flanders Make + Institut Pascal logos (SVG/PNG, square-ish) *or* permission to fetch the official ones | `public/milestones/logos/`, set `logo:` on the 3 milestones, company logos on the timeline | [x] 2026-11-29: FM (symbol on brand teal #00bdaf, from flandersmake.be), Institut Pascal (P mark, institutpascal.uca.fr), Flanders' DRIVE (2013 wordmark via Wayback Machine; too wide to read at pin size). LASMEA (provided by Merwan 2026-11-29, on the 2011 MSc pin) |
| 4 | **Profile photo** | One 4:5 portrait | Contact page (and home if it fits), optimised WebP | [ ] |
| 5 | **ALARMM media** | Results video (YouTube link or file) + 3–6 images | Project page gallery, remove the `pending` entries | [ ] |
| 6 | **ROBOCONS media** | 3–6 prototype images | Same as 5; replaces the "Coming soon" card on the home page | [ ] |
| 7 | **Projects batch A** | For each: 1–2 sentences, years, 2–4 tags — RETAIN VILICON, SMART VISION VIL, Vision-Coock, DRONE-AI, PILS | Fill `src/pages/projects/index.astro` | [ ] |
| 8 | **Projects batch B** | Same — Product Counting, Box Counting v2, FAMAR, Vision Social Distancing, Ventilator – VUB | Same | [ ] |
| 9 | **Projects batch C** | Same — Smart Cobot, Inwaredrones ICON, Smart Connectivity, Mobots, DVS | Same | [ ] |
| 10 | **Projects batch D** | Same — HiL Setup, Indoor Drone Inspection, Locator, Mecha 4.0 / P-Laser, Blind Spot Detection | Same | [ ] |
| 11 | **Impossible List** | Your own goals (replace the copied ones): each done / not done, public / private | Rewrite `src/content/impossible-list/`, drop the "under construction" banner | [ ] |
| 12 | **Personal milestones** | 3–5 moments (year + one line + optional photo). **Privacy rule**: year and country only, no birth dates, no kids' names or schools, no addresses | Add to `src/content/milestones/` | [ ] |
| 13+ | **Travels backlog (#4)** | One trip per session in `inbox/travels/YYYY-MM-DD-City-Country/` (photos + a few lines of notes) | Pipeline runs; check text and pin. Once 5+ countries: build the visited-countries panel | [~] 2026-11-29: 11 trips added (Murol/Chambon, Bouharoune, Versailles, Dec 2011 road trip Geneva→Bern→Zurich→Stuttgart→Frankfurt→Amsterdam→Brussels, Barcelona). That makes 7 countries (not 8: Algeria, France, Spain, Switzerland, Germany, Netherlands, Belgium); the panel is built (#27). Brussels still has no photo. Trips accept `precision: month` when the day is unknown (Barcelona). |

Optional, any time: fix the CV at its source (no phone, no village); ask GitHub Support to purge cached views and old PR refs (#1–#19) after the 2026-11-19 history rewrite.

## Inputs needed from Merwan
- **Library**: Medium links for Book's Resume n°1, 2, 6, 8, 10–14; photos of fronts (4 missing: see `inbox/books/NEEDED.md`) and spines (any printed book; each one also sets the true thickness).
- ~~Birth year~~: received, kept private (never public).
- **Profile photo**, ideally a 4:5 portrait (now only for the contact page).
- **Logos** for Flanders Make and Institut Pascal (SVG or PNG, square-ish), or permission to fetch the official ones.
- **ALARMM** results video and images; **ROBOCONS** prototype images.
- **Milestones**: personal and family moments, and photos.
- **Impossible List**: your own goals, each marked done or not done, and public or private.
- **Projects**: 1–2 sentences, years and tags for the 20 projects still saying "Details to be added" (split into batches A–D in the roadmap above).

## Working notes for Claude
- **Run `npm test` before every PR** (build + `scripts/smoke-test.mjs`: nav on every page, internal links, library data, headless Chrome at 390–1440 px). CI runs it on every PR (`test.yml`) and before each deploy. Headless Chrome needs the async `execFile`, not `execFileSync` (the test serves dist/ itself; a sync call deadlocks).
- **/library data**: `books.json` (generated, public fields only: never reviews/private notes), `book-notes.json` (title/author fixes, `hide`, `cover: false`, `summary`, measured `size: {h, t}` cm), `book-categories.json` (7 shelves), `book-covers.json` (generated: `src` goodreads/openlibrary/photo, `aspect`, `colour`, optional `spine`). The scene is in cm via container-query units (`--cm`); keep new furniture in cm too.
- Covers: Goodreads book page og:image first (exact edition), Open Library fallback; Google Books API is quota-blocked without a key. Check new covers on a contact sheet before committing.
- Repo: `Merwanski/merwan.birem`, branch `main`. A push to `main` deploys, so check `gh run list -w deploy.yml`.
- **Check `git branch --show-current` before committing.** On 2026-10-05 a commit landed on a stale branch, and the output filter hid the push error.
- Shell quirk: long bash heredocs containing quotes can break. Write a script file with the Write tool and run it instead.
- Local preview: `npm run build && npx astro preview --port 4329`. If the Chrome extension's screenshots time out (hidden tab), use headless Chrome: `"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --screenshot=out.png --window-size=1280,900 --force-device-scale-factor=2 --virtual-time-budget=3000 <url>`. Headless has a minimum width, so narrow captures look cut off; measure mobile overflow in an iframe instead.
- Source files use **CRLF** line endings: sed or heredoc patches fail on them. Use the Edit tool, or a Node script that normalises line endings.
- Design tokens are in `src/styles/global.css` (`@theme` holds the cream light values, overridden under `:root[data-theme='dark']`). The theme choice is stored under the `localStorage` key `theme-v2` (renamed so everyone starts on cream). Use semantic classes (`text-muted`, `bg-surface-2`, `chip`, `focus-list`, `heading-label`), never raw palette classes. `.card` is a **grid** class for home cards; for a plain box use `rounded-xl border bg-surface p-5`.
- jspdf (memento mori PDF) is imported dynamically so it only loads on click; keep it that way.
- Travel pages display `city` + `country`; the `title` field is never shown.
- Content style: write from the user's notes and sources only, and don't invent details. Keep `/now` short; details belong on the project pages.
