import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const papers = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/papers' }),
  schema: z.object({
    title: z.string(),
    authors: z.array(z.string()),
    year: z.number(),
    venue: z.string().optional(),
    abstract: z.string(),
    pdf_url: z.string().nullable().optional(),
    doi: z.string().nullable().optional(),
    tags: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    citations: z.number().optional(),
    thumbnail: z.string().nullable().optional(),
    figure: z.string().nullable().optional(),
  }),
});

const milestones = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/milestones' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    category: z.enum(['professional', 'personal', 'academic', 'travel', 'family']),
    summary: z.string(),
    featured: z.boolean().default(false),
    // "milestone" = a step in education/career (big pin in its lane); "achievement" = a
    // highlight along the way (paper, project start, tech transfer), shown as a small icon
    type: z.enum(['milestone', 'achievement']).default('milestone'),
    // How precisely the date is known: shown as "2011", "Sep 2010" or "20 Jun 2026"
    precision: z.enum(['year', 'month', 'day']).default('day'),
    // Badge on the timeline dot: "flag:be" (public/flags/be.svg), "logo:file.svg"
    // (public/milestones/logos/), "logo-fill:file.png" (same folder, full-bleed
    // square that fills the whole pin), "icon:paper|degree|globe|rocket" or "text:FM"
    icon: z.string().regex(/^(flag|logo|logo-fill|icon|text):.+$/).optional(),
  }),
});

const impossibleList = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/impossible-list' }),
  schema: z.object({
    title: z.string(),
    category: z.enum(['travel', 'learning', 'physical', 'professional', 'family', 'creative', 'social']),
    status: z.enum(['todo', 'in-progress', 'done']),
    visibility: z.enum(['public', 'private']).default('public'),
    date_achieved: z.coerce.date().optional(),
    summary: z.string().optional(),
  }),
});

const travels = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/travels' }),
  schema: z.object({
    title: z.string(),
    country: z.string(),
    flag: z.string(),
    city: z.string(),
    date: z.coerce.date(),
    lat: z.number(),
    lng: z.number(),
    highlights: z.string(),
    tags: z.array(z.string()).default([]),
    cover: z.string().nullable().optional(),
    photos: z.array(z.string()).default([]),
    // "month" when the exact day is not known: shown as "December 2011"
    precision: z.enum(['month', 'day']).default('day'),
    // Multi-stop trips: same journey name on every stop, stop = order along the route
    journey: z.string().optional(),
    stop: z.number().int().positive().optional(),
  }),
});

// Projects with a detail page. Projects without details stay in the list in
// src/pages/projects/index.astro.
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    name: z.string(),
    years: z.string(),
    description: z.string(),
    tags: z.array(z.string()).default([]),
    featured: z.boolean().default(false), // shown under "Key Projects" on the home page
    order: z.number().default(100), // home page order, lowest first
    role: z.string().optional(),
    facts: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
    links: z.array(z.object({ label: z.string(), href: z.string() })).default([]),
    youtube: z.string().optional(), // video id
    gallery: z.array(z.object({ src: z.string(), caption: z.string() })).default([]),
    papers: z.array(z.string()).default([]), // paper slugs in src/content/papers
    // Media still to come: shown as "under construction" placeholders
    pending: z.array(z.object({ label: z.string(), kind: z.enum(['image', 'video', 'photo']).default('image') })).default([]),
  }),
});

// Full blog posts published on the site first (content-studio scripts/publish_to_site.py).
// Images sit next to index.md in src/content/blog/<slug>/ so Astro optimises them.
const blog = defineCollection({
  loader: glob({ pattern: '**/index.md', base: './src/content/blog', generateId: ({ entry }) => entry.split('/')[0] }),
  schema: ({ image }) => z.object({
    title: z.string(),
    subtitle: z.string().default(''),
    date: z.coerce.date(),
    article_no: z.number().optional(),
    category: z.string().default('General'),
    pillar: z.string().default(''),
    tags: z.array(z.string()).default([]),
    summary: z.string().default(''),
    medium_url: z.string().default(''),
    // Set when Medium was first (posts from before site-first publishing); empty = this page is the original.
    canonical: z.string().default(''),
    hero: image().optional(),
    hero_alt: z.string().default(''),
    thumb: image().optional(), // list thumbnail when there is no hero
  }),
});

export const collections = { blog, papers, milestones, 'impossible-list': impossibleList, travels, projects };
