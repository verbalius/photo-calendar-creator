import { get, set } from "idb-keyval";
import { t } from "./i18n";
import type { Rite } from "./church";
import type { CustomEvent } from "./events";
import type { Category } from "./holidays";

export interface Settings {
  year: number;
  country: string;
  region: string;
  categories: Category[];
  substitutes: boolean;
  lang: string;
  weekStart: 0 | 1;
  rite: Rite;
  churchDetail: "great" | "daily"; // great feasts only, or a saint for every day
  colors: { holiday: string; feast: string; fast: string; weekend: string; event: string };
  events: CustomEvent[]; // own birthdays and events
  font: FontName;
  paper: PaperName;
  ratio: number;   // % of the page height used by photos
  gap: number;     // mm between photos
  radius: number;  // mm corner radius
  cover: boolean;
  title: string;
  names: boolean;  // holiday names inside day cells
  binder: boolean;  // leave a top margin for the printer's punched holes + hanger cut-out (grey guide in preview)
}

export interface Slot { photo: string | null; fx: number; fy: number; zoom: number }
export interface Page { layout: string; slots: Slot[] }
export interface Project { settings: Settings; pages: Page[] }

export interface PhotoMeta { id: string; name: string; w: number; h: number; taken: string; dated: boolean }
export interface Photo extends PhotoMeta { url: string; thumbUrl: string }

export const PAPERS = {
  A4: [210, 297], A3: [297, 420], A5: [148, 210],
  Letter: [215.9, 279.4], Legal: [215.9, 355.6], Tabloid: [279.4, 431.8],
} as const;
export type PaperName = keyof typeof PAPERS;

// Liberation fonts are used when installed; Arimo / Tinos / Cousine (bundled) are their
// metric-compatible equivalents, so the layout is identical either way.
export const FONTS = {
  "Inter": "Inter, system-ui, sans-serif",
  "JetBrains Mono": "'JetBrains Mono', ui-monospace, monospace",
  "Liberation Sans": "'Liberation Sans', Arimo, Arial, sans-serif",
  "Liberation Serif": "'Liberation Serif', Tinos, 'Times New Roman', serif",
  "Liberation Mono": "'Liberation Mono', Cousine, 'Courier New', monospace",
} as const;
export type FontName = keyof typeof FONTS;

const today = new Date();

// Default locality: Ukraine (Ukrainian names, Monday first, Greek Catholic church calendar).
export const DEFAULTS: Settings = {
  year: today.getFullYear() + (today.getMonth() >= 8 ? 1 : 0),
  country: "UA",
  region: "",
  categories: ["public"],
  substitutes: false,
  lang: "uk",
  weekStart: 1,
  rite: "greek",
  churchDetail: "great",
  colors: { holiday: "#c82829", feast: "#c9457f", fast: "#8959a8", weekend: "#8e908c", event: "#4271ae" }, // from palettes.ts
  events: [],
  font: "Inter",
  paper: "A4",
  ratio: 55,
  gap: 2,
  radius: 1.5,
  cover: true,
  title: "",
  names: true,
  binder: true,
};

export const MAX_SLOTS = 4;
// Best result: a cover photo plus 4 per month (49). At least 1 per month (12) is required.
export const RECOMMEND = { minimum: 12, best: 12 * MAX_SLOTS + 1, maximum: 12 * MAX_SLOTS + 1 };

export const state: { project: Project; photos: Map<string, Photo> } = {
  project: { settings: structuredClone(DEFAULTS), pages: [] },
  photos: new Map(),
};

export const slot = (photo: string | null = null): Slot => ({ photo, fx: 0.5, fy: 0.5, zoom: 1 });

// ------------------------------------------------------------------ persistence (IndexedDB)

const PROJECT_KEY = "project";
export const loadProject = () => get<Project>(PROJECT_KEY);

let timer: number | undefined;
let onSaved: ((s: string) => void) | null = null;
export const setSaveListener = (fn: (s: string) => void) => { onSaved = fn; };

export function saveProject() {
  onSaved?.(t("saving…"));
  clearTimeout(timer);
  timer = window.setTimeout(async () => {
    await set(PROJECT_KEY, structuredClone(state.project));
    onSaved?.(t("saved"));
  }, 400);
}
