/* Public holidays.
 *
 * Source: the open-source `date-holidays` package (community-maintained data, ~200 countries,
 * https://github.com/commenthol/date-holidays). It is loaded lazily, being the biggest dependency.
 * Ukraine is the exception: its data there is outdated, so it comes from ./ukraine.ts
 * (Labour Code of Ukraine, Article 73).
 *
 * Only European countries and a few others where these calendars are most often made are offered
 * (see COUNTRY_GROUPS). Russia and Belarus are not offered, and neither are their languages.
 */

import type HolidaysType from "date-holidays";
import { ukraineHolidays } from "./ukraine";

export const CATEGORIES = ["public", "bank", "school", "optional", "observance"] as const;
export type Category = (typeof CATEGORIES)[number];

export interface Country { code: string; name: string; group: "europe" | "other" }

/** Countries offered in the picker (ISO 3166 codes), if the holiday data covers them. */
export const COUNTRY_GROUPS = {
  europe: [
    "AD", "AL", "AT", "BA", "BE", "BG", "CH", "CY", "CZ", "DE", "DK", "EE", "ES", "FI", "FR", "GB", "GE", "GR",
    "HR", "HU", "IE", "IS", "IT", "LI", "LT", "LU", "LV", "MC", "MD", "ME", "MK", "MT", "NL", "NO", "PL", "PT",
    "RO", "RS", "SE", "SI", "SK", "SM", "UA", "VA",
  ],
  // most used outside Europe, incl. the largest Ukrainian communities abroad
  other: ["US", "CA", "AU", "NZ", "BR", "AR", "MX", "IL", "TR"],
} as const;
export interface Region { code: string; name: string }
export interface HolidayResult { byDate: Map<string, string[]>; language: string }

const BLOCKED_COUNTRIES = new Set(["RU", "BY"]);
const BLOCKED_LANGS = new Set(["ru", "be"]);
const allowedLang = (l: string) => !BLOCKED_LANGS.has(l.split("-")[0].toLowerCase());

let modP: Promise<typeof HolidaysType> | null = null;
const lib = () => (modP ??= import("date-holidays").then(m => m.default));

/** Offered countries, named and sorted in the interface language. `keep` is always included (a saved choice). */
export async function listCountries(uiLang: string, keep?: string): Promise<Country[]> {
  const Holidays = await lib();
  const covered = new Holidays().getCountries("en") as Record<string, string>;
  let display: Intl.DisplayNames | null = null;
  try { display = new Intl.DisplayNames([uiLang], { type: "region" }); } catch { /* old browser */ }
  const nameOf = (code: string) => display?.of(code) || covered[code] || code;
  const out: Country[] = [];
  for (const group of ["europe", "other"] as const)
    for (const code of COUNTRY_GROUPS[group])
      if (code in covered || code === "UA") out.push({ code, name: nameOf(code), group });
  if (keep && !BLOCKED_COUNTRIES.has(keep) && !out.some(c => c.code === keep) && keep in covered)
    out.push({ code: keep, name: nameOf(keep), group: "other" });
  return out.sort((a, b) => a.name.localeCompare(b.name, uiLang));
}

export async function listRegions(country: string): Promise<Region[]> {
  if (BLOCKED_COUNTRIES.has(country)) return [];
  const Holidays = await lib();
  const states = (new Holidays().getStates(country, "en") || {}) as Record<string, string>;
  return Object.entries(states).map(([code, name]) => ({ code, name })).sort((a, b) => a.name.localeCompare(b.name, "en"));
}

/** Ukrainian name for a moved day off, whatever the data calls it. */
const SUBSTITUTE_UK = "перенесено";

export async function countryHolidays(
  country: string, region: string, year: number, lang: string,
  categories: Category[], substitutes: boolean,
): Promise<HolidayResult> {
  if (BLOCKED_COUNTRIES.has(country)) return { byDate: new Map(), language: lang };
  if (country === "UA") {
    return { byDate: categories.includes("public") ? ukraineHolidays(year, lang, substitutes) : new Map(), language: lang };
  }

  const Holidays = await lib();
  const hd = region ? new Holidays(country, region) : new Holidays(country);
  const available = ((hd.getLanguages() || []) as string[]).filter(allowedLang);
  const base = lang.split("-")[0];
  const language = available.find(l => l === lang) || available.find(l => l.split("-")[0] === base)
    || available.find(l => l === "en") || available[0] || "en";
  hd.setLanguages(language);

  const byDate = new Map<string, string[]>();
  for (const h of hd.getHolidays(year) || []) {
    if (!categories.includes(h.type as Category)) continue;
    if (h.substitute && !substitutes) continue;
    let name = h.name;
    if (h.substitute && language.startsWith("uk")) name = name.replace(/\(([^)]*)\)\s*$/, `(${SUBSTITUTE_UK})`);
    // `date` is local to the country ("2027-01-01 00:00:00"); a holiday may span several days.
    const days = Math.max(1, Math.round((new Date(h.end).getTime() - new Date(h.start).getTime()) / 86400000));
    const first = new Date(h.date.slice(0, 10) + "T00:00:00Z");
    for (let i = 0; i < days; i++) {
      const key = new Date(first.getTime() + i * 86400000).toISOString().slice(0, 10);
      if (+key.slice(0, 4) !== year) continue;
      const list = byDate.get(key) || [];
      if (!list.includes(name)) list.push(name);
      byDate.set(key, list);
    }
  }
  return { byDate, language };
}
