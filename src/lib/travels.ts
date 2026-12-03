// Shared trip data for the Travels pages: trips in date order, multi-stop
// journeys grouped together, and countries in the order they were first visited.
import { getCollection, type CollectionEntry } from 'astro:content';

export type Trip = CollectionEntry<'travels'>;

export const B = import.meta.env.BASE_URL.replace(/\/?$/, '/');
export const url = (p?: string | null) => (p ? `${B}${p.replace(/^\//, '')}` : null);
export const tripHref = (t: Trip) => `${B}travels/${t.id}`;
export const coverOf = (t: Trip) => url(t.data.cover ?? t.data.photos[0]);
export const monthLabel = (t: Trip) =>
  t.data.date.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });

// Privacy rule: pins are shown at 2 decimals (≈1 km) at most
export const round2 = (n: number) => Math.round(n * 100) / 100;

export interface Journey {
  name: string;
  stops: Trip[];
  date: Date;
}
export type Entry = { kind: 'trip'; trip: Trip; date: Date } | { kind: 'journey'; journey: Journey; date: Date };

export interface Country {
  name: string;
  flag: string;
  firstYear: number;
  lastYear: number;
  trips: number;
  slug: string;
}

export const slugify = (s: string) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export async function loadTravels() {
  const trips = (await getCollection('travels')).sort(
    (a, b) => a.data.date.valueOf() - b.data.date.valueOf() || (a.data.stop ?? 0) - (b.data.stop ?? 0),
  );

  const journeys = new Map<string, Journey>();
  for (const t of trips) {
    if (!t.data.journey) continue;
    const j = journeys.get(t.data.journey) ?? { name: t.data.journey, stops: [], date: t.data.date };
    j.stops.push(t);
    journeys.set(t.data.journey, j);
  }
  for (const j of journeys.values()) j.stops.sort((a, b) => (a.data.stop ?? 0) - (b.data.stop ?? 0));

  // One entry per standalone trip, one per journey (at its first stop's date)
  const seen = new Set<string>();
  const entries: Entry[] = [];
  for (const t of trips) {
    if (t.data.journey) {
      if (seen.has(t.data.journey)) continue;
      seen.add(t.data.journey);
      const journey = journeys.get(t.data.journey)!;
      entries.push({ kind: 'journey', journey, date: journey.date });
    } else entries.push({ kind: 'trip', trip: t, date: t.data.date });
  }

  const countryMap = new Map<string, Country>();
  for (const t of trips) {
    const y = t.data.date.getFullYear();
    const c = countryMap.get(t.data.country);
    if (c) {
      c.trips++;
      c.lastYear = y;
    } else countryMap.set(t.data.country, { name: t.data.country, flag: t.data.flag, firstYear: y, lastYear: y, trips: 1, slug: slugify(t.data.country) });
  }

  const years = [...new Set(trips.map((t) => t.data.date.getFullYear()))];
  const stats = {
    countries: countryMap.size,
    cities: new Set(trips.map((t) => t.data.city)).size,
    trips: trips.length,
    photos: trips.reduce((s, t) => s + t.data.photos.length, 0),
    firstYear: years[0],
    lastYear: years[years.length - 1],
  };

  return { trips, entries, journeys: [...journeys.values()], countries: [...countryMap.values()], stats };
}
