import { renderPunchGuide } from "./binding";
/* Rendering calendar pages (preview and export) and the in-page photo editing. */

import type { Fast, Feast } from "./church";
import { $$, h, isMobile, mm } from "./dom";
import { eventsOn } from "./events";
import { t } from "./i18n";
import { aspect, bestLayout, frameSize, geom, template, TEMPLATES } from "./layout";
import type { Geometry } from "./layout";
import { FONTS, MAX_SLOTS, PAPERS, saveProject, slot, state } from "./state";
import type { Slot } from "./state";

export const DATA = {
  holidays: new Map<string, string[]>(),
  feasts: new Map<string, Feast[]>(),
  fasts: [] as Fast[],
};

export let selected: { p: number; s: number } | null = null;
export const setSelected = (v: typeof selected) => { selected = v; swapping = false; };
const isSelected = (p: number, s: number) => selected?.p === p && selected?.s === s;

/** Swap by tapping: the next frame tapped trades places with the selected one. */
export let swapping = false;
let onSelect: () => void = () => {};
export const setSelectHandler = (fn: () => void) => { onSelect = fn; };

/** Select a frame in the preview without rendering the pages again. */
export function select(v: typeof selected) {
  setSelected(v);
  $$("#pages .frame").forEach(f => f.classList.toggle("sel", isSelected(+f.dataset.p!, +f.dataset.s!)));
  onSelect();
}
export function toggleSwap() { swapping = !swapping && !!selected; onSelect(); }

let onChange: () => void = () => {};
export const setChangeHandler = (fn: () => void) => { onChange = fn; };
const changed = () => { onChange(); saveProject(); };

// ------------------------------------------------------------------ CSS variables

export function applyPageStyle() {
  const S = state.project.settings;
  const [W, H] = PAPERS[S.paper] || PAPERS.A4;
  (document.getElementById("page-style") as HTMLStyleElement).textContent = `@page { size: ${W}mm ${H}mm; margin: 0; }`;
  const root = document.documentElement.style;
  root.setProperty("--cal-font", FONTS[S.font] || FONTS.Inter);
  for (const [k, v] of Object.entries(S.colors)) root.setProperty("--c-" + k, v);
  root.setProperty("--radius", S.radius + "mm");
  root.setProperty("--u", String(W / 210));
}

// ------------------------------------------------------------------ text helpers

export function monthName(m: number) {
  return new Intl.DateTimeFormat(state.project.settings.lang, { month: "long" }).format(new Date(2001, m, 1));
}

function weekdayNames() {
  const S = state.project.settings;
  const fmt = new Intl.DateTimeFormat(S.lang, { weekday: "short" });
  return [...Array(7).keys()].map(i => {
    const dow = (S.weekStart + i) % 7;
    return { dow, name: fmt.format(new Date(2001, 0, 7 + dow)).replace(".", "") }; // 2001-01-07 was a Sunday
  });
}

const LABELS: Record<string, Record<string, string>> = {
  holiday: { en: "Public holiday", uk: "Державне свято", pl: "Święto państwowe", de: "Feiertag" },
  feast: { en: "Church feast", uk: "Церковне свято", pl: "Święto kościelne", de: "Kirchenfest" },
  event: {
    en: "Birthdays and events", uk: "Дні народження та події", pl: "Urodziny i wydarzenia", de: "Geburtstage und Ereignisse",
    fr: "Anniversaires et événements", it: "Compleanni ed eventi", es: "Cumpleaños y eventos",
    ro: "Zile de naștere și evenimente", nl: "Verjaardagen en evenementen", pt: "Aniversários e eventos",
  },
};
const label = (k: string) => LABELS[k][state.project.settings.lang] || LABELS[k].en;

const iso = (y: number, m: number, d: number) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const fastOn = (ds: string) => DATA.fasts.find(f => f.start <= ds && ds <= f.end);

// ------------------------------------------------------------------ pages

/** Build one page. `interactive` adds editing controls (preview only). */
export function renderPage(p: number, interactive: boolean): HTMLElement {
  const S = state.project.settings;
  const G = geom(p);
  const page = h("div", { class: "page", lang: S.lang, style: { width: mm(G.W), height: mm(G.H) } });
  page.append(renderPhotos(p, G, interactive));
  if (p === 0) {
    const top = G.MT + G.photoH;
    page.append(h("div", {
      class: "cover-title",
      style: { left: mm(G.M), top: mm(top), width: mm(G.cw), height: mm(G.H - top - G.M) },
    }, h("div", { class: "big" }, S.year), S.title ? h("div", { class: "sub" }, S.title) : null));
  } else {
    renderMonth(page, p, G);
  }
  if (interactive && S.binder) page.append(renderPunchGuide(G.W, G.MT)); // preview only, not exported
  return page;
}

export function renderPageTools(p: number): HTMLElement {
  const pg = state.project.pages[p];
  const n = pg.slots.length;
  const few = TEMPLATES[n].length < 2;
  return h("div", { class: "page-tools" },
    h("b", {}, p === 0 ? t("Cover") : monthName(p - 1)),
    h("span", {}, t(n === 1 ? "· {n} photo" : "· {n} photos", { n })),
    h("button", { "data-tool": "prev", "aria-label": t("Previous layout for this page's frames."), onclick: () => cycleLayout(p, -1), disabled: few }, "◀"),
    h("button", { "data-tool": "next", onclick: () => cycleLayout(p, 1), disabled: few }, t("layout ▶")),
    h("button", { "data-tool": "add", onclick: () => addSlot(p), disabled: n >= MAX_SLOTS }, t("+ frame")),
    h("button", { "data-tool": "remove", onclick: () => removeSlot(p, n - 1), disabled: n === 0 }, t("− frame")),
    h("button", {
      "data-tool": "fit",
      onclick: () => { state.project.pages[p] = bestLayout(p, pg.slots.map(s => s.photo).filter(Boolean)); changed(); },
    }, t("fit")),
  );
}

function renderPhotos(p: number, G: Geometry, interactive: boolean) {
  const pg = state.project.pages[p];
  const tpl = template(pg.slots.length, pg.layout);
  const area = h("div", { class: "photos", style: { left: mm(G.area.x), top: mm(G.area.y), width: mm(G.area.w), height: mm(G.area.h) } });
  tpl.r.forEach((rect, s) => {
    const sl = pg.slots[s];
    const [fw, fh] = frameSize(G, rect);
    const isSel = interactive && isSelected(p, s);
    const frame = h("div", {
      class: "frame" + (isSel ? " sel" : ""), "data-p": p, "data-s": s,
      style: { left: rect[0] * 100 + "%", top: rect[1] * 100 + "%", width: rect[2] * 100 + "%", height: rect[3] * 100 + "%" },
    });
    const inner = h("div", { class: "inner", style: { left: mm(G.g / 2), top: mm(G.g / 2), width: mm(fw), height: mm(fh) } });
    const photo = sl.photo ? state.photos.get(sl.photo) : undefined;
    if (photo) {
      const img = h("img", { src: photo.url, alt: "", draggable: false });
      placeImg(img, sl, fw / fh);
      inner.append(img);
      if (interactive) attachPan(inner, img, p, s, sl, fw / fh);
    } else if (interactive) {
      inner.append(h("div", { class: "empty" }, isMobile() ? t("Tap to add a photo") : t("Drop a photo here")));
    }
    frame.append(inner);
    if (interactive) attachFrameEditing(frame, inner, p, s, sl, fw / fh);
    area.append(frame);
  });
  return area;
}

/** Size/position the image so it covers the frame, scaled by zoom and panned to (fx, fy). */
function placeImg(img: HTMLImageElement, sl: Slot, frameAR: number) {
  const ar = aspect(sl.photo);
  let w: number, hh: number;
  if (ar > frameAR) { hh = 100; w = (100 * ar) / frameAR; } else { w = 100; hh = (100 * frameAR) / ar; }
  w *= sl.zoom; hh *= sl.zoom;
  Object.assign(img.style, {
    width: w + "%", height: hh + "%",
    left: -(w - 100) * sl.fx + "%", top: -(hh - 100) * sl.fy + "%",
  });
}

function renderMonth(page: HTMLElement, p: number, G: Geometry) {
  const S = state.project.settings, m = p - 1, y = +S.year;
  const top = G.MT + G.photoH;
  page.append(h("div", {
    class: "mhead",
    style: { left: mm(G.M), top: mm(top), width: mm(G.cw), height: mm(G.headH), paddingTop: mm(5 * G.u) },
  }, h("span", { class: "mname" }, monthName(m)), h("span", { class: "myear" }, y)));

  const lead = (new Date(y, m, 1).getDay() - S.weekStart + 7) % 7;
  const days = new Date(y, m + 1, 0).getDate();
  const rows = Math.ceil((lead + days) / 7);
  const gridTop = top + G.headH;
  const grid = h("div", {
    class: "grid",
    style: {
      left: mm(G.M), top: mm(gridTop), width: mm(G.cw), height: mm(G.H - G.M - G.legendH - gridTop),
      gridTemplateRows: `${6 * G.u}mm repeat(${rows}, 1fr)`,
    },
  });
  const weekend = (dow: number) => dow === 0 || dow === 6;
  for (const { dow, name } of weekdayNames()) grid.append(h("div", { class: "wd" + (weekend(dow) ? " we" : "") }, name));

  const same = (a: string, b: string) => { a = a.toLowerCase(); b = b.toLowerCase(); return a.includes(b) || b.includes(a); };
  const monthFasts = new Map<string, Fast>();
  let monthEvents = false;
  for (let i = 0; i < rows * 7; i++) {
    const d = i - lead + 1;
    if (d < 1 || d > days) { grid.append(h("div", { class: "cell blank" })); continue; }
    const ds = iso(y, m + 1, d);
    const dow = (S.weekStart + i) % 7;
    const hol = DATA.holidays.get(ds) || [];
    const feasts = DATA.feasts.get(ds) || [];
    const fast = fastOn(ds);
    const own = eventsOn(S.events, y, m + 1, d);
    if (own.length) monthEvents = true;
    if (fast) monthFasts.set(fast.name, fast);
    const great = feasts.filter(f => f.kind !== "saint");
    const cls = ["cell", weekend(dow) && "we", own.length && "event", great.length && "feast", hol.length && "hol", fast && "fast"].filter(Boolean).join(" ");
    // Own events come first and are always written, even with holiday names off.
    const names: HTMLElement[] = own.map(n => h("div", { class: "e" }, n));
    if (S.names) {
      hol.forEach(n => names.push(h("div", { class: "h" }, n)));
      feasts.filter(f => !hol.some(n => same(n, f.name)))
        .forEach(f => names.push(h("div", { class: f.kind === "saint" ? "s" : "f" }, f.name)));
    }
    grid.append(h("div", { class: cls, title: [...own, ...hol, ...feasts.map(f => f.name), fast?.name].filter(Boolean).join("\n") },
      h("div", { class: "num" }, d),
      feasts.some(f => f.kind === "fast_day") ? h("span", { class: "fdot" }) : null,
      names.length ? h("div", { class: "names" }, names) : null));
  }
  page.append(grid);

  const fmt = new Intl.DateTimeFormat(S.lang, { day: "numeric", month: "short", timeZone: "UTC" });
  const fd = (s: string) => fmt.format(new Date(s + "T12:00:00Z"));
  const items: HTMLElement[] = [];
  if (DATA.holidays.size) items.push(h("span", {}, h("i", { class: "k-dot", style: { background: "var(--c-holiday)" } }), label("holiday")));
  if (S.rite !== "none") items.push(h("span", {}, h("i", { class: "k-dot", style: { background: "var(--c-feast)" } }), label("feast")));
  if (monthEvents) items.push(h("span", {}, h("i", { class: "k-dot", style: { background: "var(--c-event)" } }), label("event")));
  for (const f of monthFasts.values())
    items.push(h("span", {}, h("i", { class: "k-bar", style: { background: "var(--c-fast)" } }), h("b", {}, f.name), ` ${fd(f.start)} – ${fd(f.end)}`));
  page.append(h("div", {
    class: "legend",
    style: { left: mm(G.M), top: mm(G.H - G.M - G.legendH + 2 * G.u), width: mm(G.cw), height: mm(G.legendH) },
  }, items));
}

// ------------------------------------------------------------------ editing

function attachFrameEditing(frame: HTMLElement, inner: HTMLElement, p: number, s: number, sl: Slot, frameAR: number) {
  const stop = (fn: () => void) => (e: Event) => { e.stopPropagation(); fn(); };
  frame.append(h("div", { class: "ftools" },
    h("span", {},
      h("span", {
        class: "grip", draggable: true, title: t("Drag onto another frame to swap"),
        ondragstart: (e: DragEvent) => { e.dataTransfer!.setData("text/x-slot", `${p},${s}`); e.dataTransfer!.effectAllowed = "move"; },
      }, "⠿")),
    h("span", {},
      sl.photo && h("button", { title: t("Zoom out"), onclick: stop(() => zoomSlot(sl, 1 / 1.15)) }, "−"),
      sl.photo && h("button", { title: t("Zoom in"), onclick: stop(() => zoomSlot(sl, 1.15)) }, "+"),
      sl.photo && h("button", { title: t("Reset crop"), onclick: stop(() => resetCrop(sl)) }, "⟲"),
      sl.photo && h("button", { title: t("Clear photo"), onclick: stop(() => clearSlot(sl)) }, "✕"),
      h("button", { title: t("Delete this frame"), onclick: stop(() => removeSlot(p, s)) }, "🗑"),
    )));

  frame.addEventListener("click", () => {
    if (swapping && selected && !isSelected(p, s)) {
      const from = selected;
      setSelected({ p, s });
      swapSlots(from.p, from.s, p, s);
    } else select(isSelected(p, s) ? null : { p, s });
  });
  frame.addEventListener("dragover", e => { e.preventDefault(); frame.classList.add("drop"); });
  frame.addEventListener("dragleave", () => frame.classList.remove("drop"));
  frame.addEventListener("drop", e => {
    e.preventDefault();
    frame.classList.remove("drop");
    const photo = e.dataTransfer!.getData("text/x-photo");
    const from = e.dataTransfer!.getData("text/x-slot");
    if (photo) placePhoto(p, s, photo);
    else if (from) {
      const [p2, s2] = from.split(",").map(Number);
      swapSlots(p, s, p2, s2);
    }
  });
  // Zoom with the wheel only for the selected frame or Ctrl/⌘ (trackpad pinch); otherwise scroll the page.
  inner.addEventListener("wheel", e => {
    if (!sl.photo || !(isSelected(p, s) || e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    sl.zoom = clampZoom(sl.zoom * Math.exp(-e.deltaY * 0.0015));
    const img = inner.querySelector("img");
    if (img) placeImg(img, sl, frameAR);
    saveProject();
  }, { passive: false });
}

/** Drag to move the crop, two fingers to zoom. By touch this needs the frame to be selected;
 *  otherwise the finger scrolls the page (see `touch-action` in style.css). */
function attachPan(inner: HTMLElement, img: HTMLImageElement, p: number, s: number, sl: Slot, frameAR: number) {
  const fingers = new Map<number, { x: number; y: number }>();
  let moved = false;
  let start: { x: number; y: number; dist: number; zoom: number; w: number; h: number; u: number; v: number } | null = null;

  /** Centre of the fingers as a fraction of the frame, and the distance between them in px. */
  const gesture = () => {
    const r = inner.getBoundingClientRect(), [a, b = a] = [...fingers.values()];
    return {
      x: ((a.x + b.x) / 2 - r.left) / r.width, y: ((a.y + b.y) / 2 - r.top) / r.height,
      dist: Math.hypot(a.x - b.x, a.y - b.y),
    };
  };
  /** Start again from the current crop, whenever a finger is added or lifted. */
  const begin = () => {
    if (!fingers.size) { start = null; return; }
    const g = gesture(), w = parseFloat(img.style.width) / 100, h = parseFloat(img.style.height) / 100;
    // (u, v): the point of the picture under the fingers; it stays under them during the gesture
    start = { ...g, zoom: sl.zoom, w, h, u: (g.x + (w - 1) * sl.fx) / w, v: (g.y + (h - 1) * sl.fy) / h };
  };
  const pan = (size: number, at: number, point: number, now: number) =>
    size - 1 > 0.002 ? Math.min(1, Math.max(0, (point * size - at) / (size - 1))) : now;

  inner.addEventListener("pointerdown", e => {
    if (e.button !== 0 || fingers.size >= 2) return;
    if (e.pointerType === "touch" && !isSelected(p, s)) return;
    if (!fingers.size) moved = false;
    inner.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    begin();
  });
  inner.addEventListener("pointermove", e => {
    const f = fingers.get(e.pointerId);
    if (!f || !start) return;
    // a finger is never quite still: small movements are a tap
    if (!moved && fingers.size === 1 && Math.abs(e.clientX - f.x) + Math.abs(e.clientY - f.y) <= (e.pointerType === "touch" ? 8 : 3)) return;
    moved = true;
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture();
    if (fingers.size === 2 && start.dist > 0) sl.zoom = clampZoom(start.zoom * g.dist / start.dist);
    const k = sl.zoom / start.zoom;
    sl.fx = pan(start.w * k, g.x, start.u, sl.fx);
    sl.fy = pan(start.h * k, g.y, start.v, sl.fy);
    placeImg(img, sl, frameAR);
  });
  const end = (e: PointerEvent) => {
    if (!fingers.delete(e.pointerId)) return;
    begin();
    if (fingers.size || !moved) return;
    // Swallow the click that follows a drag so the frame selection does not toggle.
    const swallow = (ev: Event) => ev.stopPropagation();
    inner.parentElement!.addEventListener("click", swallow, { capture: true, once: true });
    setTimeout(() => inner.parentElement?.removeEventListener("click", swallow, { capture: true }), 50);
    saveProject();
  };
  inner.addEventListener("pointerup", end);
  inner.addEventListener("pointercancel", end);
}

const clampZoom = (z: number) => Math.min(5, Math.max(1, z));

export function zoomSlot(sl: Slot, factor: number) { sl.zoom = clampZoom(sl.zoom * factor); changed(); }
export function resetCrop(sl: Slot) { Object.assign(sl, { fx: .5, fy: .5, zoom: 1 }); changed(); }
export function clearSlot(sl: Slot) { sl.photo = null; changed(); }

function swapSlots(p: number, s: number, p2: number, s2: number) {
  const a = state.project.pages[p].slots, b = state.project.pages[p2].slots;
  [a[s], b[s2]] = [b[s2], a[s]];
  changed();
}

export function placePhoto(p: number, s: number, id: string) {
  Object.assign(state.project.pages[p].slots[s], { photo: id, fx: .5, fy: .5, zoom: 1 });
  changed();
}

function cycleLayout(p: number, dir: number) {
  const pg = state.project.pages[p];
  const list = TEMPLATES[pg.slots.length];
  const i = list.findIndex(l => l.id === pg.layout);
  pg.layout = list[(i + dir + list.length) % list.length].id;
  changed();
}

function addSlot(p: number) {
  const pg = state.project.pages[p];
  if (pg.slots.length >= MAX_SLOTS) return;
  pg.slots.push(slot());
  pg.layout = TEMPLATES[pg.slots.length][0].id;
  setSelected({ p, s: pg.slots.length - 1 });
  changed();
}

export function removeSlot(p: number, s: number) {
  const pg = state.project.pages[p];
  if (s < 0) return;
  pg.slots.splice(s, 1);
  pg.layout = TEMPLATES[pg.slots.length][0].id;
  setSelected(null);
  changed();
}

/** How often each photo is used on the visible pages. */
export function usage() {
  const u = new Map<string, number>();
  state.project.pages.forEach((pg, i) => {
    if (i === 0 && !state.project.settings.cover) return;
    pg.slots.forEach(s => s.photo && u.set(s.photo, (u.get(s.photo) || 0) + 1));
  });
  return u;
}
