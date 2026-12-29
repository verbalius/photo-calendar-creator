/* The user's own birthdays and events. Stored in the project settings, so they are kept in the
 * browser and in the project .zip. */

export type EventKind = "birthday" | "event";

/** Birthdays are yearly; `year` is the birth year (optional, used for the age).
 *  Events with a `year` happen only in that year; without one, every year. */
export interface CustomEvent { id: string; kind: EventKind; name: string; month: number; day: number; year: number | null }

export const YEAR_MIN = 1900, YEAR_MAX = 2099;
const daysIn = (y: number, month: number) => new Date(y, month, 0).getDate();
const wholeIn = (v: unknown, min: number, max: number): v is number => Number.isInteger(v) && (v as number) >= min && (v as number) <= max;

/** Does this date exist? 29 February is fine when no year is given. */
export const validDate = (day: number, month: number, year: number | null) =>
  wholeIn(month, 1, 12) && wholeIn(day, 1, daysIn(year ?? 2000, month));

export const newId = () => "e" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export const byDate = (a: CustomEvent, b: CustomEvent) => a.month - b.month || a.day - b.day || a.name.localeCompare(b.name);

/** Is the event on the calendar of year `y`? */
export const occursIn = (e: CustomEvent, y: number) =>
  e.year == null || (e.kind === "birthday" ? y >= e.year : y === e.year);

/** Text for the day cell: the name, with the age reached that year for a birthday with a birth year. */
function labelIn(e: CustomEvent, y: number) {
  const age = e.kind === "birthday" && e.year != null ? y - e.year : 0;
  return age > 0 ? `${e.name} (${age})` : e.name;
}

/** Labels of the events on one day. Those on 29 February move to the 28th in other years. */
export function eventsOn(events: CustomEvent[], y: number, month: number, day: number): string[] {
  return events
    .filter(e => e.month === month && Math.min(e.day, daysIn(y, month)) === day && occursIn(e, y))
    .sort(byDate)
    .map(e => labelIn(e, y));
}

/** Keep only well-formed events (a project file may hold anything). */
export function sanitizeEvents(raw: unknown): CustomEvent[] {
  if (!Array.isArray(raw)) return [];
  const out: CustomEvent[] = [];
  for (const e of raw as Partial<CustomEvent>[]) {
    if (!e || typeof e.name !== "string" || !e.name.trim()) continue;
    const kind = e.kind === "birthday" ? "birthday" : "event";
    const year = wholeIn(e.year, YEAR_MIN, YEAR_MAX) ? e.year : null;
    if (!validDate(e.day!, e.month!, year)) continue;
    out.push({ id: newId(), kind, name: e.name.trim().slice(0, 80), month: e.month!, day: e.day!, year });
  }
  return out;
}
