import { BINDING_CLEARANCE } from "./binding";
import { MAX_SLOTS, PAPERS, slot, state } from "./state";
import type { Page } from "./state";

/** Layout templates: rectangles as [x, y, w, h] fractions of the photo area. */
export type Rect = [number, number, number, number];
export interface Template { id: string; r: Rect[] }

export const TEMPLATES: Record<number, Template[]> = {
  0: [{ id: "0", r: [] }],
  1: [{ id: "1", r: [[0, 0, 1, 1]] }],
  2: [
    { id: "2h", r: [[0, 0, .5, 1], [.5, 0, .5, 1]] },
    { id: "2wl", r: [[0, 0, .62, 1], [.62, 0, .38, 1]] },
    { id: "2wr", r: [[0, 0, .38, 1], [.38, 0, .62, 1]] },
    { id: "2v", r: [[0, 0, 1, .5], [0, .5, 1, .5]] },
  ],
  3: [
    { id: "3l", r: [[0, 0, .6, 1], [.6, 0, .4, .5], [.6, .5, .4, .5]] },
    { id: "3r", r: [[0, 0, .4, .5], [0, .5, .4, .5], [.4, 0, .6, 1]] },
    { id: "3t", r: [[0, 0, 1, .58], [0, .58, .5, .42], [.5, .58, .5, .42]] },
    { id: "3c", r: [[0, 0, 1 / 3, 1], [1 / 3, 0, 1 / 3, 1], [2 / 3, 0, 1 / 3, 1]] },
  ],
  4: [
    { id: "4g", r: [[0, 0, .5, .5], [.5, 0, .5, .5], [0, .5, .5, .5], [.5, .5, .5, .5]] },
    { id: "4l", r: [[0, 0, .62, 1], [.62, 0, .38, 1 / 3], [.62, 1 / 3, .38, 1 / 3], [.62, 2 / 3, .38, 1 / 3]] },
    { id: "4t", r: [[0, 0, 1, .6], [0, .6, 1 / 3, .4], [1 / 3, .6, 1 / 3, .4], [2 / 3, .6, 1 / 3, .4]] },
    { id: "4m", r: [[0, 0, .5, 1], [.5, 0, .5, .5], [.5, .5, .25, .5], [.75, .5, .25, .5]] },
  ],
};

export const template = (n: number, id: string) => TEMPLATES[n].find(t => t.id === id) || TEMPLATES[n][0];

export interface Geometry {
  W: number; H: number; u: number; M: number; MT: number; g: number; cw: number; ch: number;
  photoH: number; headH: number; legendH: number;
  area: { x: number; y: number; w: number; h: number };
}

/** Page geometry in millimetres. Page 0 is the cover. */
export function geom(pageIdx: number): Geometry {
  const S = state.project.settings;
  const [W, H] = PAPERS[S.paper] || PAPERS.A4;
  const u = W / 210;
  const M = 9 * u, g = +S.gap;
  // With the binder on, the top margin leaves room for punched holes and the hanger cut-out: the printer
  // prints the whole sheet and punches it afterwards. Scaled with the paper, never less than the real clearance.
  const MT = S.binder ? Math.max(M, BINDING_CLEARANCE * Math.max(1, u)) : M;
  const cw = W - 2 * M, ch = H - MT - M;
  const photoH = pageIdx === 0 ? ch * 0.8 : ch * S.ratio / 100;
  return {
    W, H, u, M, MT, g, cw, ch, photoH, headH: 17 * u, legendH: 6 * u,
    area: { x: M - g / 2, y: MT - g / 2, w: cw + g, h: photoH + g },
  };
}

export const frameSize = (G: Geometry, r: Rect): [number, number] => [r[2] * G.area.w - G.g, r[3] * G.area.h - G.g];

export const aspect = (id: string | null) => {
  const m = id ? state.photos.get(id) : undefined;
  return m ? m.w / m.h : 1.5;
};

function* permutations<T>(arr: T[]): Generator<T[]> {
  if (arr.length <= 1) { yield arr.slice(); return; }
  for (let i = 0; i < arr.length; i++) {
    const rest = [...arr.slice(0, i), ...arr.slice(i + 1)];
    for (const p of permutations(rest)) yield [arr[i], ...p];
  }
}

/** Pick the template and photo order that crops the least. */
export function bestLayout(pageIdx: number, photos: (string | null)[]): Page {
  const G = geom(pageIdx);
  let best: { cost: number; id: string; perm: (string | null)[] } | null = null;
  for (const t of TEMPLATES[photos.length]) {
    for (const perm of permutations(photos)) {
      let cost = 0;
      t.r.forEach((rect, i) => {
        const [fw, fh] = frameSize(G, rect);
        cost += Math.abs(Math.log(aspect(perm[i]) / (fw / fh)));
      });
      if (!best || cost < best.cost - 1e-9) best = { cost, id: t.id, perm };
    }
  }
  return best ? { layout: best.id, slots: best.perm.map(p => slot(p)) } : { layout: "0", slots: [] };
}

const monthOf = (taken: string) => +taken.slice(5, 7) - 1;

/** Distribute all photos across cover + 12 months. */
export function autoArrange() {
  const P = state.project;
  const all = [...state.photos.values()].sort((a, b) => a.taken.localeCompare(b.taken) || a.name.localeCompare(b.name));
  P.pages = Array.from({ length: 13 }, () => ({ layout: "1", slots: [slot()] }));
  if (!all.length) return;
  let pool = all.slice();

  // Cover: the photo whose shape best fits the cover frame.
  if (P.settings.cover) {
    const G = geom(0);
    const ar = G.area.w / G.area.h;
    const fit = (i: number) => Math.abs(Math.log(pool[i].w / pool[i].h / ar));
    let bi = 0;
    pool.forEach((_, i) => { if (fit(i) < fit(bi)) bi = i; });
    const cover = pool.length > 1 ? pool.splice(bi, 1)[0] : pool[0];
    P.pages[0] = bestLayout(0, [cover.id]);
  }

  // Fewer than 12: reuse pictures so every month gets one.
  while (pool.length < 12) pool = pool.concat(pool.slice(0, 12 - pool.length));
  pool = pool.slice(0, 12 * MAX_SLOTS);
  const n = pool.length;

  // Base share per month; extras go to months in which most photos were taken.
  const taken = Array(12).fill(0);
  pool.forEach(m => taken[monthOf(m.taken)]++);
  const counts = Array(12).fill(Math.floor(n / 12));
  [...Array(12).keys()]
    .sort((a, b) => taken[b] - taken[a] || ((a * 5) % 12) - ((b * 5) % 12))
    .slice(0, n % 12)
    .forEach(m => counts[m]++);

  // Same month as taken when possible, otherwise the nearest month with room.
  const months: string[][] = Array.from({ length: 12 }, () => []);
  const left: typeof pool = [];
  for (const m of pool) {
    const mm = monthOf(m.taken);
    if (months[mm].length < counts[mm]) months[mm].push(m.id); else left.push(m);
  }
  for (const m of left) {
    const mm = monthOf(m.taken);
    let bestM = -1, bestD = 99;
    for (let k = 0; k < 12; k++) {
      if (months[k].length >= counts[k]) continue;
      const d = Math.min(Math.abs(k - mm), 12 - Math.abs(k - mm));
      if (d < bestD) { bestD = d; bestM = k; }
    }
    if (bestM >= 0) months[bestM].push(m.id);
  }
  months.forEach((ids, i) => { P.pages[i + 1] = bestLayout(i + 1, ids); });
}

/** Keep a loaded project consistent with the photos that exist. */
export function sanitizePages(pages: Page[] | undefined): Page[] | null {
  if (!pages || pages.length !== 13) return null;
  return pages.map(pg => {
    const slots = (pg.slots || []).slice(0, MAX_SLOTS).map(s => ({
      ...slot(), ...s, photo: s.photo && state.photos.has(s.photo) ? s.photo : null,
    }));
    return { slots, layout: template(slots.length, pg.layout).id };
  });
}
