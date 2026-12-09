/* Public holidays via the `date-holidays` package (loaded lazily: it is the biggest dependency). */

import type HolidaysType from "date-holidays";

export const CATEGORIES = ["public", "bank", "school", "optional", "observance"] as const;
export type Category = (typeof CATEGORIES)[number];

export interface Country { code: string; name: string }
export interface Region { code: string; name: string }
export interface HolidayResult { byDate: Map<string, string[]>; language: string }

let modP: Promise<typeof HolidaysType> | null = null;
const lib = () => (modP ??= import("date-holidays").then(m => m.default));

export async function listCountries(lang: string): Promise<Country[]> {
  const Holidays = await lib();
  const names = new Holidays().getCountries(lang) as Record<string, string>;
  return Object.entries(names)
    .map(([code, name]) => ({ code, name }))
    .sort((a, b) => a.name.localeCompare(b.name, lang));
}

export async function listRegions(country: string, lang: string): Promise<Region[]> {
  const Holidays = await lib();
  const states = (new Holidays().getStates(country, lang) || {}) as Record<string, string>;
  return Object.entries(states).map(([code, name]) => ({ code, name })).sort((a, b) => a.name.localeCompare(b.name, lang));
}

export async function countryHolidays(
  country: string, region: string, year: number, lang: string,
  categories: Category[], substitutes: boolean,
): Promise<HolidayResult> {
  const Holidays = await lib();
  const hd = region ? new Holidays(country, region) : new Holidays(country);
  const available = (hd.getLanguages() || []) as string[];
  const language = available.find(l => l === lang) || available.find(l => l.split("-")[0] === lang.split("-")[0]) || available[0] || "en";
  hd.setLanguages(language);
  const byDate = new Map<string, string[]>();
  for (const h of hd.getHolidays(year) || []) {
    if (!categories.includes(h.type as Category)) continue;
    if (h.substitute && !substitutes) continue;
    // `date` is local to the country ("2027-01-01 00:00:00"); a holiday may span several days.
    const days = Math.max(1, Math.round((new Date(h.end).getTime() - new Date(h.start).getTime()) / 86400000));
    const first = new Date(h.date.slice(0, 10) + "T00:00:00Z");
    for (let i = 0; i < days; i++) {
      const key = new Date(first.getTime() + i * 86400000).toISOString().slice(0, 10);
      if (+key.slice(0, 4) !== year) continue;
      const list = byDate.get(key) || [];
      if (!list.includes(h.name)) list.push(h.name);
      byDate.set(key, list);
    }
  }
  return { byDate, language };
}
