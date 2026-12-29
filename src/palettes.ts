/* One fixed set of 16 colours that match each other, based on the base16 "Tomorrow" theme
 * (Chris Kempson). Holiday, feast, fasting, weekend and own events each pick one colour from this set.
 * Tomorrow has no pink, plum, leaf or indigo, so those four are added in the same
 * lightness and saturation. */

import type { Key } from "./i18n";

export interface Colour { id: string; name: Key; hex: string }

export const COLOURS: Colour[] = [
  { id: "red", name: "Red", hex: "#c82829" },          // Tomorrow base08
  { id: "orange", name: "Orange", hex: "#f5871f" },    // Tomorrow base09
  { id: "yellow", name: "Yellow", hex: "#eab700" },    // Tomorrow base0A
  { id: "green", name: "Green", hex: "#718c00" },      // Tomorrow base0B
  { id: "aqua", name: "Aqua", hex: "#3e999f" },        // Tomorrow base0C
  { id: "blue", name: "Blue", hex: "#4271ae" },        // Tomorrow base0D
  { id: "purple", name: "Purple", hex: "#8959a8" },    // Tomorrow base0E
  { id: "brown", name: "Brown", hex: "#a3685a" },      // Tomorrow base0F
  { id: "pink", name: "Pink", hex: "#c9457f" },
  { id: "plum", name: "Plum", hex: "#9b3f86" },
  { id: "leaf", name: "Leaf", hex: "#3f8f5f" },
  { id: "indigo", name: "Indigo", hex: "#5a5fb0" },
  { id: "black", name: "Black", hex: "#1d1f21" },      // Tomorrow base07
  { id: "fg", name: "Foreground", hex: "#4d4d4c" },    // Tomorrow base05
  { id: "comment", name: "Comment", hex: "#8e908c" },  // Tomorrow base03
  { id: "silver", name: "Silver", hex: "#b4b7b4" },
];

export type Role = "holiday" | "feast" | "fast" | "weekend" | "event";
export const ROLES: { id: Role; label: Key }[] = [
  { id: "holiday", label: "Public holiday" },
  { id: "feast", label: "Church feast" },
  { id: "fast", label: "Fasting" },
  { id: "weekend", label: "Weekend" },
  { id: "event", label: "Birthdays & events" },
];
export const DEFAULT_COLOURS: Record<Role, string> = {
  holiday: "#c82829", feast: "#c9457f", fast: "#8959a8", weekend: "#8e908c", event: "#4271ae",
};

/** Keep only colours from the set (older saves may hold other values). */
export function normaliseColours(c: Partial<Record<Role, string>> | undefined): Record<Role, string> {
  const ok = (v?: string) => !!v && COLOURS.some(x => x.hex === v.toLowerCase());
  const out = { ...DEFAULT_COLOURS };
  for (const r of ROLES) if (ok(c?.[r.id])) out[r.id] = c![r.id]!.toLowerCase();
  return out;
}
