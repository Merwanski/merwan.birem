// Shared milestone helpers: date format, category colours, timeline tracks and
// life chapters (eras).
import { getCollection, type CollectionEntry } from 'astro:content';

export type Milestone = CollectionEntry<'milestones'>;

export const formatDate = (m: Milestone) =>
  m.data.date.toLocaleDateString('en-GB',
    m.data.precision === 'year' ? { year: 'numeric' }
    : m.data.precision === 'month' ? { month: 'short', year: 'numeric' }
    : { day: 'numeric', month: 'short', year: 'numeric' });

export const chipColors: Record<string, string> = {
  professional: 'bg-accent-soft text-accent',
  academic: 'bg-warning-soft text-warning',
  personal: 'bg-success-soft text-success',
  travel: 'bg-tint-steel text-tint-steel-ink',
  family: 'bg-surface-2 text-ink',
};
export const dotColors: Record<string, string> = {
  professional: 'bg-accent',
  academic: 'bg-warning',
  personal: 'bg-success',
  travel: 'bg-tint-steel-ink',
  family: 'bg-ink',
};

// Timeline tracks: steps in education and career get a big pin in their lane;
// achievements (and anything else) are small icons on the Highlights track.
export const LANES = [
  { id: 'education', label: 'Education', category: 'academic' },
  { id: 'career', label: 'Career', category: 'professional' },
] as const;
export const trackOf = (m: Milestone): string =>
  m.data.type === 'achievement' ? 'highlights' : LANES.find((l) => l.category === m.data.category)?.id ?? 'highlights';

// Life chapters. Each runs from its start to the next one's start.
// Country/city level only (privacy rule).
export const ERAS = [
  { start: '2000-01-01', name: 'Algeria', place: 'Electronics engineering' },
  { start: '2010-09-01', name: 'Clermont-Ferrand', place: 'MSc & PhD, France' },
  { start: '2015-05-01', name: "Flanders' DRIVE", place: 'Belgium' },
  { start: '2018-01-01', name: 'Flanders Make', place: 'Belgium' },
].map((e) => ({ ...e, startDate: new Date(e.start) }));

export async function loadMilestones() {
  const asc = (await getCollection('milestones')).sort((a, b) => a.data.date.getTime() - b.data.date.getTime());
  const eras = ERAS.map((e, i) => ({ ...e, endDate: ERAS[i + 1]?.startDate ?? null }));
  return { asc, eras };
}
