// Fonts are bundled (no Google Fonts request) so the app works offline and in PDF export.
import "@fontsource/inter/300.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/jetbrains-mono/300.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/600.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import "@fontsource/arimo/400.css";
import "@fontsource/arimo/700.css";
import "@fontsource/tinos/400.css";
import "@fontsource/tinos/700.css";
import "@fontsource/cousine/400.css";
import "@fontsource/cousine/700.css";
import "./style.css";

import { churchCalendar } from "./church";
import type { Feast } from "./church";
import { $, $$, h } from "./dom";
import { CATEGORIES, countryHolidays, listCountries, listRegions } from "./holidays";
import type { Category } from "./holidays";
import { autoArrange, sanitizePages } from "./layout";
import { dailySaints } from "./saints";
import { PALETTES, paletteById } from "./palettes";
import { downloadPdf } from "./pdf";
import { ACCEPT, importFiles, loadStoredPhotos, makeSamplePhotos, removeAllPhotos, removePhoto } from "./photos";
import {
  applyPageStyle, DATA, placePhoto, renderPage, renderPageTools, selected, setChangeHandler, setSelected, usage,
} from "./render";
import { DEFAULTS, loadProject, RECOMMEND, saveProject, setSaveListener, slot, state } from "./state";
import type { FontName, PaperName, Settings } from "./state";

const S = () => state.project.settings;

// ------------------------------------------------------------------ data

async function loadData() {
  const s = S();
  try {
    const r = await countryHolidays(s.country, s.region, +s.year, s.lang, s.categories, s.substitutes);
    DATA.holidays = r.byDate;
  } catch (e) {
    console.error(e);
    DATA.holidays = new Map();
  }
  const ch = churchCalendar(+s.year, s.rite, s.lang);
  DATA.feasts = new Map<string, Feast[]>();
  for (const f of ch.feasts) DATA.feasts.set(f.date, [...(DATA.feasts.get(f.date) || []), f]);
  if (s.churchDetail === "daily") {
    for (const f of dailySaints(+s.year, s.rite, s.lang, new Set(DATA.feasts.keys())))
      DATA.feasts.set(f.date, [...(DATA.feasts.get(f.date) || []), f]);
  }
  DATA.fasts = ch.fasts;
}

// ------------------------------------------------------------------ rendering

function render() {
  applyPageStyle();
  const box = $("#pages");
  box.replaceChildren();
  for (let p = S().cover ? 0 : 1; p <= 12; p++) box.append(h("div", { class: "page-wrap" }, renderPageTools(p), renderPage(p, true)));
  renderTray();
}

function renderTray() {
  const u = usage();
  $("#tray").replaceChildren(...[...state.photos.values()].map(m => {
    const n = u.get(m.id) || 0;
    return h("div", {
      class: "thumb" + (n ? "" : " unused"), draggable: true,
      title: `${m.name}\n${m.w}×${m.h}\n${m.dated ? "taken" : "file date"} ${m.taken}`,
      ondragstart: (e: DragEvent) => { e.dataTransfer!.setData("text/x-photo", m.id); e.dataTransfer!.effectAllowed = "copy"; },
      onclick: () => selected ? placePhoto(selected.p, selected.s, m.id) : status("Select a frame first (click it), then a photo."),
    },
    h("img", { src: m.thumbUrl, loading: "lazy", alt: "" }),
    h("span", { class: "badge" }, n ? "×" + n : "unused"),
    h("button", {
      class: "del", title: "Remove this photo",
      onclick: async (e: Event) => {
        e.stopPropagation();
        await removePhoto(m.id);
        state.project.pages.forEach(pg => pg.slots.forEach(s => { if (s.photo === m.id) s.photo = null; }));
        render(); saveProject();
      },
    }, "✕"));
  }));
  renderReco(u);
}

function renderReco(u: Map<string, number>) {
  const n = state.photos.size;
  const unused = [...state.photos.keys()].filter(k => !u.has(k)).length;
  let line: HTMLElement;
  if (n === 0) line = h("div", { class: "warn" }, "No pictures yet — add some (or try the samples).");
  else if (n < RECOMMEND.minimum) line = h("div", { class: "warn" }, `Only ${n} — some pictures are reused. Add ${RECOMMEND.minimum - n} more for one per month.`);
  else if (n > RECOMMEND.maximum) line = h("div", { class: "warn" }, `${n} is more than fits (${RECOMMEND.maximum}); ${unused} unused — pick your favourites.`);
  else line = h("div", { class: "ok" }, `${n} pictures — good. ${unused ? unused + " unused." : "All placed."}`);
  $("#reco").replaceChildren(
    h("div", {}, "Recommended: min ", h("b", {}, RECOMMEND.minimum), " (1 per month) · ideal ",
      h("b", {}, `${RECOMMEND.idealMin}–${RECOMMEND.idealMax}`), " (cover + 1–3 per month) · max ",
      h("b", {}, RECOMMEND.maximum), " (cover + 4 per month)"),
    line);
}

let statusTimer = 0;
function status(msg: string) {
  const el = $("#save-state");
  el.textContent = msg; el.style.color = "#b4541a";
  clearTimeout(statusTimer);
  statusTimer = window.setTimeout(() => { el.style.color = ""; el.textContent = ""; }, 3000);
}

// ------------------------------------------------------------------ photos

async function addFiles(files: File[]) {
  if (!files.length) return;
  const hadPhotos = state.photos.size > 0;
  const prog = $("#progress");
  const { added, failed } = await importFiles(files, (d, t) => { prog.textContent = d < t ? `Importing ${d + 1} / ${t}…` : ""; });
  prog.textContent = failed.length ? `Could not read: ${failed.join(", ")}` : "";
  if (!added) return render();
  const empty = state.project.pages.every(pg => pg.slots.every(s => !s.photo));
  if (!hadPhotos || empty || confirm(`${added} photo(s) added. Re-arrange all pages automatically?\n(Cancel keeps your layout; new photos wait in the tray.)`)) {
    autoArrange();
  }
  render(); saveProject();
}

function bindPhotoInputs() {
  for (const id of ["#file", "#folder"]) {
    const input = $<HTMLInputElement>(id);
    if (id === "#file") input.accept = ACCEPT;
    input.addEventListener("change", () => { addFiles([...(input.files || [])]); input.value = ""; });
  }
  let depth = 0;
  const hasFiles = (e: DragEvent) => !!e.dataTransfer?.types.includes("Files");
  window.addEventListener("dragenter", e => { if (hasFiles(e)) { depth++; document.body.classList.add("dragging"); } });
  window.addEventListener("dragleave", e => { if (hasFiles(e) && --depth <= 0) { depth = 0; document.body.classList.remove("dragging"); } });
  window.addEventListener("dragover", e => { if (hasFiles(e)) e.preventDefault(); });
  window.addEventListener("drop", e => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    depth = 0; document.body.classList.remove("dragging");
    addFiles([...(e.dataTransfer?.files || [])]);
  });
  $("#samples").addEventListener("click", async () => {
    $("#progress").textContent = "Creating sample pictures…";
    addFiles(await makeSamplePhotos());
  });
  $("#clear").addEventListener("click", async () => {
    if (!confirm("Remove all photos from this browser?")) return;
    await removeAllPhotos();
    autoArrange(); render(); saveProject();
  });
  $("#auto").addEventListener("click", () => {
    if (confirm("Re-arrange all photos automatically? Your manual changes will be replaced.")) {
      setSelected(null); autoArrange(); render(); saveProject();
    }
  });
}

// ------------------------------------------------------------------ settings panel

async function bindSettings() {
  const countrySel = $<HTMLSelectElement>("#country");
  const fillCountries = async () => {
    const list = await listCountries(S().lang);
    countrySel.replaceChildren(...list.map(c => h("option", { value: c.code }, c.name)));
    countrySel.value = S().country;
  };
  const fillRegions = async () => {
    const regions = await listRegions(S().country, S().lang);
    $("#region-wrap").style.display = regions.length ? "" : "none";
    $("#region").replaceChildren(h("option", { value: "" }, "— whole country —"), ...regions.map(r => h("option", { value: r.code }, r.name)));
    $<HTMLSelectElement>("#region").value = S().region || "";
  };
  const renderCats = () => {
    $("#categories").replaceChildren(...CATEGORIES.map(c => h("button", {
      class: "chip" + (S().categories.includes(c) ? " on" : ""),
      onclick: () => {
        const cats = S().categories;
        S().categories = cats.includes(c) ? cats.filter(x => x !== c) : [...cats, c];
        renderCats(); refetch();
      },
    }, c)));
  };
  const segs: [string, () => string][] = [
    ["#weekstart", () => String(S().weekStart)], ["#rite", () => S().rite],
    ["#churchDetail", () => S().churchDetail], ["#font", () => S().font],
  ];
  const paintRange = (el: HTMLInputElement) =>
    el.style.setProperty("--p", ((+el.value - +el.min) / (+el.max - +el.min)) * 100 + "%");
  const sync = () => {
    const s = S();
    const v = (id: string, val: string | number) => { $<HTMLInputElement>(id).value = String(val); };
    v("#year", s.year); v("#lang", s.lang); v("#paper", s.paper);
    v("#ratio", s.ratio); $("#ratio-v").textContent = s.ratio + "%";
    v("#gap", s.gap); $("#gap-v").textContent = s.gap + " mm";
    v("#radius", s.radius); $("#radius-v").textContent = s.radius + " mm";
    $<HTMLInputElement>("#cover").checked = s.cover; v("#title", s.title);
    $<HTMLInputElement>("#names").checked = s.names; $<HTMLInputElement>("#substitutes").checked = s.substitutes;
    $$("#palettes button").forEach(b => b.classList.toggle("on", b.dataset.v === s.palette));
    for (const [id, get] of segs) $$(id + " button").forEach(b => b.classList.toggle("on", b.dataset.v === get()));
    $("#churchDetail").style.opacity = s.rite === "none" ? ".45" : "";
    $$<HTMLInputElement>("input[type=range]").forEach(paintRange);
  };

  await fillCountries(); await fillRegions(); renderCats(); sync();

  const refetch = async () => { await loadData(); render(); saveProject(); };
  const on = (id: string, ev: string, fn: (e: Event & { target: HTMLInputElement }) => void) =>
    $(id).addEventListener(ev, fn as EventListener);
  const changed = () => { sync(); render(); saveProject(); };

  on("#year", "change", e => { S().year = +e.target.value || DEFAULTS.year; refetch(); });
  on("#country", "change", async e => { S().country = e.target.value; S().region = ""; await fillRegions(); refetch(); });
  on("#region", "change", e => { S().region = e.target.value; refetch(); });
  on("#lang", "change", async e => { S().lang = e.target.value; await fillCountries(); await fillRegions(); refetch(); });
  const seg = (id: string, apply: (v: string) => void, fetch = false) =>
    $$(id + " button").forEach(b => b.addEventListener("click", () => { apply(b.dataset.v!); sync(); if (fetch) refetch(); else changed(); }));
  seg("#weekstart", v => { S().weekStart = +v as 0 | 1; });
  seg("#rite", v => { S().rite = v as Settings["rite"]; }, true);
  seg("#churchDetail", v => { S().churchDetail = v as Settings["churchDetail"]; }, true);
  seg("#font", v => { S().font = v as FontName; });
  on("#substitutes", "change", e => { S().substitutes = e.target.checked; refetch(); });
  $("#palettes").replaceChildren(...PALETTES.map(p => h("button", {
    "data-v": p.id, title: p.name,
    onclick: () => {
      const { holiday, feast, fast, weekend } = paletteById(p.id);
      S().palette = p.id;
      S().colors = { holiday, feast, fast, weekend };
      sync(); applyPageStyle(); saveProject();
    },
  }, h("span", { class: "chips4" }, [p.holiday, p.feast, p.fast, p.weekend].map(c => h("i", { style: { background: c } }))),
     h("small", {}, p.name))));
  on("#paper", "change", e => { S().paper = e.target.value as PaperName; changed(); });
  on("#ratio", "input", e => { S().ratio = +e.target.value; changed(); });
  on("#gap", "input", e => { S().gap = +e.target.value; changed(); });
  on("#radius", "input", e => { S().radius = +e.target.value; sync(); applyPageStyle(); saveProject(); });
  on("#cover", "change", e => {
    S().cover = e.target.checked;
    if (S().cover && !state.project.pages[0].slots.length) state.project.pages[0] = { layout: "1", slots: [slot()] };
    changed();
  });
  on("#title", "input", e => { S().title = e.target.value; changed(); });
  on("#names", "change", e => { S().names = e.target.checked; changed(); });

  $("#print").addEventListener("click", () => { setSelected(null); render(); setTimeout(() => window.print(), 50); });
  const pdfBtn = $<HTMLButtonElement>("#pdf");
  pdfBtn.addEventListener("click", async () => {
    pdfBtn.disabled = true;
    const msg = $("#pdf-msg"), old = msg.textContent;
    try {
      await downloadPdf(+$<HTMLSelectElement>("#dpi").value, (d, t) => { pdfBtn.textContent = d < t ? `Rendering ${d + 1} / ${t}…` : "Saving…"; });
      msg.textContent = old;
    } catch (e) {
      console.error(e);
      msg.textContent = "PDF download failed: " + (e as Error).message + " — use Print → Save as PDF instead.";
    } finally {
      pdfBtn.disabled = false; pdfBtn.textContent = "⬇ Download PDF";
    }
  });

  const zoom = $<HTMLInputElement>("#zoom");
  const applyZoom = () => {
    document.documentElement.style.setProperty("--zoom", String(+zoom.value / 100));
    $("#zoom-v").textContent = zoom.value + "%";
    paintRange(zoom);
  };
  zoom.addEventListener("input", applyZoom);
  applyZoom();
  document.addEventListener("keydown", e => { if (e.key === "Escape" && selected) { setSelected(null); render(); } });
}

// ------------------------------------------------------------------ boot

async function boot() {
  setSaveListener(s => { $("#save-state").style.color = ""; $("#save-state").textContent = s; });
  setChangeHandler(render);
  await loadStoredPhotos();
  const saved = await loadProject();
  if (saved) {
    state.project.settings = { ...structuredClone(DEFAULTS), ...saved.settings, colors: { ...DEFAULTS.colors, ...saved.settings?.colors } };
    // Colours always come from a palette (older saves may hold free-picked colours).
    const { holiday, feast, fast, weekend } = paletteById(state.project.settings.palette);
    state.project.settings.colors = { holiday, feast, fast, weekend };
    const pages = sanitizePages(saved.pages);
    if (pages) state.project.pages = pages; else autoArrange();
  } else {
    autoArrange();
  }
  await loadData();
  await bindSettings();
  bindPhotoInputs();
  render();
}

boot().catch(e => {
  console.error(e);
  document.body.prepend(h("pre", { style: { color: "red", padding: "20px" } }, "Failed to start: " + (e as Error).message));
});
