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
import { COLOURS, normaliseColours, ROLES } from "./palettes";
import { setupTooltips } from "./tips";
import { customScrollbar } from "./scrollbar";
import { openProjectFile, saveProjectFile } from "./projectfile";
import { downloadPdf } from "./pdf";
import { ACCEPT, importFiles, loadStoredPhotos, makeSamplePhotos, removeAllPhotos, removePhoto } from "./photos";
import {
  applyPageStyle, DATA, placePhoto, renderPage, renderPageTools, selected, setChangeHandler, setSelected, usage,
} from "./render";
import { DEFAULTS, loadProject, PAPERS, RECOMMEND, saveProject, setSaveListener, slot, state } from "./state";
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

// ------------------------------------------------------------------ preview zoom

let fitMode = true;               // default: each page fits the preview area
let zoomControl: (manual?: number) => void = () => {};

/** Zoom (in %) at which one whole page, plus its toolbar, fits in the preview area —
 *  never above 100%: on big screens the page is shown at its real size. */
function fitPercent() {
  const [W, H] = PAPERS[S().paper];
  const pxW = (W * 96) / 25.4, pxH = (H * 96) / 25.4;
  const main = $("#main"), pages = $("#pages");
  const cs = getComputedStyle(pages);
  const tools = $(".page-tools") as HTMLElement | null;
  const toolsH = tools ? tools.offsetHeight + parseFloat(getComputedStyle(tools).marginBottom) : 48;
  const availW = main.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const availH = main.clientHeight - parseFloat(cs.paddingTop) - toolsH - 16; // 16px breathing room below
  const z = Math.min(availW / pxW, availH / pxH);
  return Math.max(20, Math.min(100, Math.floor(z * 100)));
}

function render() {
  applyPageStyle();
  if (fitMode) zoomControl();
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
  const perMonth = Math.min(4, Math.floor(Math.max(0, n - 1) / 12));
  if (n === 0) line = h("div", { class: "warn" }, `No pictures yet — add ${RECOMMEND.best} for the best result (or try the samples).`);
  else if (n < RECOMMEND.minimum) line = h("div", { class: "warn" }, `Only ${n} — some pictures are reused. Add ${RECOMMEND.minimum - n} more for one per month, or ${RECOMMEND.best - n} for the best result.`);
  else if (n > RECOMMEND.maximum) line = h("div", { class: "warn" }, `${n} is more than fits (${RECOMMEND.maximum}); ${unused} unused — pick your favourites.`);
  else if (n === RECOMMEND.best) line = h("div", { class: "ok" }, `${n} pictures — perfect: cover + 4 on every month.`);
  else line = h("div", { class: "ok" },
    `${n} pictures — about ${perMonth || 1} per month. Add ${RECOMMEND.best - n} more for 4 on every month.`
    + (unused ? ` ${unused} unused.` : ""));
  $("#reco").replaceChildren(
    h("div", {}, "Best: ", h("b", {}, RECOMMEND.best), " pictures — cover + ", h("b", {}, 4), " per month. Minimum ",
      h("b", {}, RECOMMEND.minimum), " (1 per month)."),
    line);
}

let statusTimer = 0;
function status(msg: string) {
  const el = $("#save-state");
  el.textContent = msg; el.style.color = "var(--status)";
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
    const list = await listCountries(S().country);
    const group = (g: string, label: string) => h("optgroup", { label },
      list.filter(c => c.group === g).map(c => h("option", { value: c.code }, c.name)));
    countrySel.replaceChildren(group("europe", "Europe"), group("other", "Other"));
    countrySel.value = S().country;
  };
  const fillRegions = async () => {
    const regions = await listRegions(S().country);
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
    $<HTMLInputElement>("#names").checked = s.names; $<HTMLInputElement>("#binder").checked = s.binder; $<HTMLInputElement>("#substitutes").checked = s.substitutes;
    $$<HTMLButtonElement>("#colours button").forEach(b => b.classList.toggle("on", s.colors[b.dataset.role as keyof Settings["colors"]] === b.dataset.v));
    for (const [id, get] of segs) $$(id + " button").forEach(b => b.classList.toggle("on", b.dataset.v === get()));
    $("#churchDetail").classList.toggle("disabled", s.rite === "none");
    $$<HTMLInputElement>("input[type=range]").forEach(paintRange);
  };

  await fillCountries(); await fillRegions(); renderCats(); sync();

  const refetch = async () => { await loadData(); render(); saveProject(); };
  const on = (id: string, ev: string, fn: (e: Event & { target: HTMLInputElement }) => void) =>
    $(id).addEventListener(ev, fn as EventListener);
  const changed = () => { sync(); render(); saveProject(); };

  const setYear = (y: number) => {
    S().year = Math.min(2099, Math.max(1900, Math.round(y) || DEFAULTS.year));
    $<HTMLInputElement>("#year").value = String(S().year);
    refetch();
  };
  on("#year", "change", e => setYear(+e.target.value));
  $("#year").addEventListener("keydown", e => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); });
  $("#year-prev").addEventListener("click", () => setYear(S().year - 1));
  $("#year-next").addEventListener("click", () => setYear(S().year + 1));
  on("#country", "change", async e => { S().country = e.target.value; S().region = ""; await fillRegions(); refetch(); });
  on("#region", "change", e => { S().region = e.target.value; refetch(); });
  on("#lang", "change", e => { S().lang = e.target.value; refetch(); });
  const seg = (id: string, apply: (v: string) => void, fetch = false) =>
    $$(id + " button").forEach(b => b.addEventListener("click", () => { apply(b.dataset.v!); sync(); if (fetch) refetch(); else changed(); }));
  seg("#weekstart", v => { S().weekStart = +v as 0 | 1; });
  seg("#rite", v => { S().rite = v as Settings["rite"]; }, true);
  seg("#churchDetail", v => { S().churchDetail = v as Settings["churchDetail"]; }, true);
  seg("#font", v => { S().font = v as FontName; });
  on("#substitutes", "change", e => { S().substitutes = e.target.checked; refetch(); });
  // Each role picks one colour from the fixed 16-colour set.
  $("#colours").replaceChildren(...ROLES.map(r => h("div", { class: "colour-row" },
    h("span", {}, r.label),
    h("div", { class: "dots" }, COLOURS.map(c => h("button", {
      "data-role": r.id, "data-v": c.hex, title: c.name, style: { background: c.hex },
      onclick: () => { S().colors[r.id] = c.hex; sync(); applyPageStyle(); saveProject(); },
    }))))));
  sync(); // mark the current colours now that the squares exist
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
  on("#binder", "change", e => { S().binder = e.target.checked; changed(); });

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
  zoomControl = (manualValue?: number) => {
    if (manualValue != null) { fitMode = false; zoom.value = String(manualValue); }
    let pct = +zoom.value;
    if (fitMode) { pct = fitPercent(); zoom.value = String(pct); }
    document.documentElement.style.setProperty("--zoom", String(pct / 100));
    $("#zoom-v").textContent = pct + "%";
    $("#fit").classList.toggle("on", fitMode);
    paintRange(zoom);
    localStorage.setItem("zoom", fitMode ? "fit" : String(pct));
  };
  const saved = localStorage.getItem("zoom");
  if (saved && saved !== "fit") { fitMode = false; zoom.value = saved; }
  zoom.addEventListener("input", () => zoomControl(+zoom.value));
  $("#fit").addEventListener("click", () => { fitMode = true; zoomControl(); });
  new ResizeObserver(() => { if (fitMode) zoomControl(); }).observe($("#main"));
  zoomControl();
  document.addEventListener("keydown", e => { if (e.key === "Escape" && selected) { setSelected(null); render(); } });
}

// ------------------------------------------------------------------ boot

async function boot() {
  bindProjectFile();
  bindTheme();
  showBuildInfo();
  setSaveListener(s => { $("#save-state").style.color = ""; $("#save-state").textContent = s; });
  setChangeHandler(render);
  await loadStoredPhotos();
  const saved = await loadProject();
  if (saved) {
    state.project.settings = { ...structuredClone(DEFAULTS), ...saved.settings, colors: { ...DEFAULTS.colors, ...saved.settings?.colors } };
    // Russia / Belarus and their languages are not offered.
    if (["RU", "BY"].includes(state.project.settings.country)) Object.assign(state.project.settings, { country: "UA", region: "" });
    if (["ru", "be"].includes(state.project.settings.lang.slice(0, 2))) state.project.settings.lang = "uk";
    // a language no longer offered (older saves): fall back to English
    const offered = $$<HTMLOptionElement>("#lang option").map(o => o.value);
    if (!offered.includes(state.project.settings.lang)) state.project.settings.lang = "en";
    // Colours always come from the 16-colour set (older saves may hold other values).
    state.project.settings.colors = normaliseColours(state.project.settings.colors);
    const pages = sanitizePages(saved.pages);
    if (pages) state.project.pages = pages; else autoArrange();
  } else {
    autoArrange();
  }
  setupTooltips();
  customScrollbar($("#panel"), { inset: 12, offset: 5 }); // inset = panel corner radius
  customScrollbar($("#main"), { inset: 10, offset: 4 });
  await loadData();
  render();             // show the calendar right away…
  await bindSettings(); // …while the country list (large holidays library) loads
  bindPhotoInputs();
  render();
}

boot().catch(e => {
  console.error(e);
  document.body.prepend(h("pre", { style: { color: "red", padding: "20px" } }, "Failed to start: " + (e as Error).message));
});

// ------------------------------------------------------------------ project file (.zip)

function bindProjectFile() {
  const saveBtn = $<HTMLButtonElement>("#save-project");
  saveBtn.addEventListener("click", async () => {
    saveBtn.disabled = true;
    status("packing project…");
    try { status(`saved ${await saveProjectFile()}`); }
    catch (err) { console.error(err); status("could not save the project"); }
    finally { saveBtn.disabled = false; }
  });
  const input = $<HTMLInputElement>("#open-file");
  input.addEventListener("change", async () => {
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    if (state.photos.size && !confirm(`Open "${file.name}"?\n\nThis replaces the current calendar and its pictures in this browser. Save the current one first if you want to keep it.`)) return;
    status("opening project…");
    try { await openProjectFile(file); }
    catch (err) { alert((err as Error).message || "Could not open the project."); status("could not open the project"); }
  });
}

// ------------------------------------------------------------------ theme (light / automatic / dark)

function bindTheme() {
  const html = document.documentElement;
  const sync = () => {
    const t = html.dataset.theme || "auto";
    $$<HTMLButtonElement>("#theme button").forEach(b => {
      b.classList.toggle("on", b.dataset.v === t);
      b.setAttribute("aria-checked", String(b.dataset.v === t));
    });
  };
  $$<HTMLButtonElement>("#theme button").forEach(b => b.addEventListener("click", () => {
    const t = b.dataset.v!;
    if (t === "auto") { delete html.dataset.theme; localStorage.removeItem("theme"); }
    else { html.dataset.theme = t; localStorage.setItem("theme", t); }
    (window as unknown as { __applyTheme?: () => void }).__applyTheme?.();
    sync();
  }));
  sync();
}

// ------------------------------------------------------------------ build info (version + commit)

function showBuildInfo() {
  const sha = __BUILD_SHA__, short = sha === "dev" ? "dev" : sha.slice(0, 7) + (__BUILD_DIRTY__ ? "+" : "");
  $("#build").replaceChildren(
    `v${__APP_VERSION__} · `,
    sha === "dev" ? short : h("a", {
      href: `https://github.com/verbalius/photo-calendar-creator/commit/${sha}`, target: "_blank", rel: "noopener",
      title: __BUILD_DIRTY__ ? `${sha}\nbuilt with uncommitted changes` : sha,
    }, short),
    ` · ${__BUILD_DATE__}`,
  );
}
