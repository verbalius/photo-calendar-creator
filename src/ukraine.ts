/* Public holidays of Ukraine, curated from the Labour Code of Ukraine (КЗпП), Article 73,
 * as amended in 2023 (laws 2763-IX, 3016-IX): https://zakon.rada.gov.ua/laws/show/322-08#n455
 *
 * The `date-holidays` data for Ukraine is outdated (it lists 2 January and 9 May), so Ukraine
 * uses this list instead.
 *
 * Substitute days (Article 67: a holiday on a weekend moves the day off to the next working
 * day) are labelled "перенесено". Note: under martial law (since 24 Feb 2022) holidays are
 * working days and no days are moved, so substitutes are off by default.
 */

import { easternEaster, isoDate } from "./church";

type Names = { uk: string; en: string };
interface Rule { date: (y: number) => Date; names: Names; since?: number; until?: number }

const D = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d));
const add = (d: Date, n: number) => new Date(d.getTime() + n * 86400000);

const RULES: Rule[] = [
  { date: y => D(y, 1, 1), names: { uk: "Новий рік", en: "New Year's Day" } },
  { date: y => D(y, 1, 7), names: { uk: "Різдво Христове", en: "Christmas (Julian)" }, until: 2023 },
  { date: y => D(y, 3, 8), names: { uk: "Міжнародний жіночий день", en: "International Women's Day" } },
  { date: y => easternEaster(y), names: { uk: "Великдень", en: "Easter" } },
  { date: y => add(easternEaster(y), 49), names: { uk: "Трійця", en: "Holy Trinity" } },
  { date: y => D(y, 5, 1), names: { uk: "День праці", en: "Labour Day" } },
  {
    date: y => D(y, 5, 8),
    names: { uk: "День пам'яті та перемоги над нацизмом у Другій світовій війні", en: "Day of Remembrance and Victory over Nazism" },
    since: 2023,
  },
  { date: y => D(y, 6, 28), names: { uk: "День Конституції України", en: "Constitution Day" } },
  { date: y => D(y, 7, 15), names: { uk: "День Української Державності", en: "Statehood Day" }, since: 2023 },
  { date: y => D(y, 8, 24), names: { uk: "День незалежності України", en: "Independence Day" } },
  { date: y => D(y, 10, 1), names: { uk: "День захисників і захисниць України", en: "Defenders' Day" }, since: 2023 },
  { date: y => D(y, 12, 25), names: { uk: "Різдво Христове", en: "Christmas" }, since: 2017 },
];

export function ukraineHolidays(year: number, lang: string, substitutes: boolean): Map<string, string[]> {
  const uk = lang.startsWith("uk");
  const out = new Map<string, string[]>();
  const push = (d: Date, name: string) => {
    const k = isoDate(d);
    if (+k.slice(0, 4) !== year) return;
    out.set(k, [...(out.get(k) || []), name]);
  };
  const days: Date[] = [];
  for (const r of RULES) {
    if ((r.since && year < r.since) || (r.until && year >= r.until)) continue;
    const d = r.date(year);
    const name = uk ? r.names.uk : r.names.en;
    push(d, name);
    days.push(d);
  }
  if (substitutes) {
    const taken = new Set(days.map(isoDate));
    for (const d of days.sort((a, b) => a.getTime() - b.getTime())) {
      const dow = d.getUTCDay();
      if (dow !== 0 && dow !== 6) continue;
      let next = add(d, dow === 6 ? 2 : 1);
      while (taken.has(isoDate(next)) || next.getUTCDay() === 0 || next.getUTCDay() === 6) next = add(next, 1);
      taken.add(isoDate(next));
      const base = (out.get(isoDate(d)) || [])[0];
      push(next, uk ? `${base} (перенесено)` : `${base} (day off moved)`);
    }
  }
  return out;
}
