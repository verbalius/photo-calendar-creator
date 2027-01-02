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
import "./mobile.css";

import { setUiLang, t, translateStatic, uiLang } from "./i18n";
import type { Key, UiLang } from "./i18n";
import { churchCalendar } from "./church";
import type { Feast } from "./church";
import { $, $$, h, isMobile } from "./dom";
import { CATEGORIES, countryHolidays, listCountries, listRegions } from "./holidays";
import type { Category } from "./holidays";
import { autoArrange, sanitizePages } from "./layout";
import { dailySaints } from "./saints";
import { sanitizeEvents } from "./events";
import { bindEvents, renderEventList, syncEventForm } from "./eventspanel";
import { COLOURS, normaliseColours, ROLES } from "./palettes";
import { bindMobile, renderSheet, setTab } from "./mobile";
import { setupTooltips } from "./tips";
import { customScrollbar } from "./scrollbar";
import { openProjectFile, saveProjectFile } from "./projectfile";
import { downloadPdf } from "./pdf";
import { ACCEPT, importFiles, loadStoredPhotos, makeSamplePhotos, removeAllPhotos, removePhoto } from "./photos";
import {
  applyPageStyle, DATA, placePhoto, renderPage, renderPageTools, select, selected, setChangeHandler, setSelected, setSelectHandler, usage,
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
 *  never above 100%: on big screens the page is shown at its real size. On a phone it fits the width. */
function fitPercent() {
  const [W, H] = PAPERS[S().paper];
  const pxW = (W * 96) / 25.4, pxH = (H * 96) / 25.4;
  const main = $("#main"), pages = $("#pages");
  const cs = getComputedStyle(pages);
  const tools = $(".page-tools") as HTMLElement | null;
  const toolsH = tools ? tools.offsetHeight + parseFloat(getComputedStyle(tools).marginBottom) : 48;
  const availW = main.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const availH = main.clientHeight - parseFloat(cs.paddingTop) - toolsH - 16; // 16px breathing room below
  const z = isMobile() ? availW / pxW : Math.min(availW / pxW, availH / pxH);
  return Math.max(20, Math.min(100, Math.floor(z * 100)));
}

function render() {
  applyPageStyle();
  if (fitMode || isMobile()) zoomControl();
  const box = $("#pages");
  box.replaceChildren();
  for (let p = S().cover ? 0 : 1; p <= 12; p++) box.append(h("div", { class: "page-wrap" }, renderPageTools(p), renderPage(p, true)));
  renderTray();
  renderSheet();
  renderEventList();
}

function renderTray() {
  const u = usage();
  $("#tray").replaceChildren(...[...state.photos.values()].map(m => {
    const n = u.get(m.id) || 0;
    return h("div", {
      class: "thumb" + (n ? "" : " unused"), draggable: true,
      title: `${m.name}\n${m.w}×${m.h}\n${m.dated ? t("taken") : t("file date")} ${m.taken}`,
      ondragstart: (e: DragEvent) => { e.dataTransfer!.setData("text/x-photo", m.id); e.dataTransfer!.effectAllowed = "copy"; },
      onclick: () => {
        if (selected) { placePhoto(selected.p, selected.s, m.id); setTab("calendar"); }
        else status(isMobile() ? t("First tap a frame in the calendar, then a photo.") : t("Select a frame first (click it), then a photo."));
      },
    },
    h("img", { src: m.thumbUrl, loading: "lazy", alt: "" }),
    h("span", { class: "badge" }, n ? "×" + n : t("unused")),
    h("button", {
      class: "del", title: t("Remove this photo"),
      onclick: async (e: Event) => {
        e.stopPropagation();
        if (isMobile() && !confirm(t("Remove this photo?"))) return; // easy to hit by accident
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
  if (n === 0) line = h("div", { class: "warn" }, t("No pictures yet — add {best} for the best result (or try the samples).", { best: RECOMMEND.best }));
  else if (n < RECOMMEND.minimum) line = h("div", { class: "warn" }, t("Only {n} — some pictures are reused. Add {toMin} more for one per month, or {toBest} for the best result.", { n, toMin: RECOMMEND.minimum - n, toBest: RECOMMEND.best - n }));
  else if (n > RECOMMEND.maximum) line = h("div", { class: "warn" }, t("{n} is more than fits ({max}); {unused} unused — pick your favourites.", { n, max: RECOMMEND.maximum, unused }));
  else if (n === RECOMMEND.best) line = h("div", { class: "ok" }, t("{n} pictures — perfect: cover + 4 on every month.", { n }));
  else line = h("div", { class: "ok" },
    t("{n} pictures — about {perMonth} per month. Add {toBest} more for 4 on every month.", { n, perMonth: perMonth || 1, toBest: RECOMMEND.best - n })
    + (unused ? " " + t("{unused} unused.", { unused }) : ""));
  $("#reco").replaceChildren(
    h("div", {}, t("Best:"), " ", h("b", {}, RECOMMEND.best), ` ${t("pictures — cover +")} `, h("b", {}, 4), ` ${t("per month. Minimum")} `,
      h("b", {}, RECOMMEND.minimum), " ", t("(1 per month).")),
    line);
}

let statusTimer = 0;
function clearStatus() {
  const el = $("#save-state");
  clearTimeout(statusTimer);
  el.style.color = ""; el.textContent = ""; el.classList.remove("toast");
}
function status(msg: string) {
  const el = $("#save-state");
  el.textContent = msg; el.style.color = "var(--status)"; el.classList.add("toast");
  clearTimeout(statusTimer);
  statusTimer = window.setTimeout(clearStatus, 3000);
}

// ------------------------------------------------------------------ photos

/** Nothing placed and no frames added yet: the first pictures may be laid out automatically. */
const untouched = () => state.project.pages.every(pg => pg.slots.length === 1 && !pg.slots[0].photo);

/** Import pictures. Dropped on a frame, the first one goes into it and the rest into the page's empty
 *  frames. Otherwise a new calendar is arranged automatically; an existing layout is never changed. */
async function addFiles(files: File[], target?: { p: number; s: number }) {
  if (!files.length) return;
  const hadPhotos = state.photos.size > 0;
  // Keep the frame itself, not its position: importing takes time and the page may be edited meanwhile.
  const frame = target && state.project.pages[target.p]?.slots[target.s];
  const prog = $("#progress");
  const { ids, added, failed } = await importFiles(files, (d, n) => {
    prog.textContent = d < n ? t("Importing {i} / {n}…", { i: d + 1, n }) : "";
    if (d < n && isMobile()) status(prog.textContent); // the Photos tab may not be open
  });
  const notes = failed.length ? [t("Could not read: {names}", { names: failed.join(", ") })] : [];

  const page = frame && state.project.pages.find(pg => pg.slots.includes(frame));
  let waiting = added;
  if (page && ids.length) {
    const frames = [frame, ...page.slots.filter(s => s !== frame && !s.photo)].slice(0, ids.length);
    frames.forEach((s, i) => Object.assign(s, slot(ids[i])));
    waiting = Math.max(0, ids.length - frames.length);
  } else if (added && !hadPhotos && untouched()) {
    autoArrange();
    waiting = 0;
    setTab("calendar");
  }
  if (waiting) notes.push(isMobile()
    ? t("Waiting among the thumbnails: {n}. Your layout is unchanged — tap a frame to place them.", { n: waiting })
    : t("Waiting among the thumbnails: {n}. Your layout is unchanged — drag them onto frames.", { n: waiting }));
  prog.textContent = notes.join(" ");
  if (isMobile()) { if (notes.length) status(prog.textContent); else clearStatus(); }
  render(); saveProject();
}

function bindPhotoInputs() {
  for (const id of ["#file", "#folder", "#sheet-file"]) {
    const input = $<HTMLInputElement>(id);
    if (id !== "#folder") input.accept = ACCEPT;
    input.addEventListener("change", () => {
      addFiles([...(input.files || [])], id === "#sheet-file" && selected ? selected : undefined);
      input.value = "";
    });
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
    const frame = e.target instanceof Element ? e.target.closest<HTMLElement>("#pages .frame") : null;
    addFiles([...(e.dataTransfer?.files || [])], frame ? { p: +frame.dataset.p!, s: +frame.dataset.s! } : undefined);
  });
  $("#samples").addEventListener("click", async () => {
    $("#progress").textContent = t("Creating sample pictures…");
    addFiles(await makeSamplePhotos());
  });
  $("#clear").addEventListener("click", async () => {
    if (!confirm(t("Remove all photos from this browser?"))) return;
    await removeAllPhotos();
    autoArrange(); render(); saveProject();
  });
  $("#auto").addEventListener("click", () => {
    if (confirm(t("Re-arrange all photos automatically? Your manual changes will be replaced."))) {
      setSelected(null); autoArrange(); render(); saveProject(); setTab("calendar");
    }
  });
}

// ------------------------------------------------------------------ settings panel

const CATEGORY_LABELS: Record<Category, Key> = {
  public: "Public", bank: "Bank", school: "School", optional: "Optional", observance: "Observance",
};

/** Change a button's or paragraph's text but keep its text node, which translateStatic() updates. */
const setText = (el: HTMLElement, text: string) => { el.firstChild!.nodeValue = text; };

async function bindSettings() {
  const countrySel = $<HTMLSelectElement>("#country");
  const fillCountries = async () => {
    const list = await listCountries(uiLang, S().country);
    const group = (g: string, label: string) => h("optgroup", { label },
      list.filter(c => c.group === g).map(c => h("option", { value: c.code }, c.name)));
    countrySel.replaceChildren(group("europe", t("Europe")), group("other", t("Other")));
    countrySel.value = S().country;
  };
  const fillRegions = async () => {
    const regions = await listRegions(S().country);
    $("#region-wrap").style.display = regions.length ? "" : "none";
    $("#region").replaceChildren(h("option", { value: "" }, t("— whole country —")), ...regions.map(r => h("option", { value: r.code }, r.name)));
    $<HTMLSelectElement>("#region").value = S().region || "";
  };
  const renderCats = () => {
    $("#categories").replaceChildren(...CATEGORIES.map(c => h("button", {
      class: "chip" + (S().categories.includes(c) ? " on" : ""), "data-v": c,
      onclick: () => {
        const cats = S().categories;
        S().categories = cats.includes(c) ? cats.filter(x => x !== c) : [...cats, c];
        renderCats(); refetch();
      },
    }, t(CATEGORY_LABELS[c]))));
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
    v("#gap", s.gap); $("#gap-v").textContent = t("{n} mm", { n: s.gap.toLocaleString(uiLang) });
    v("#radius", s.radius); $("#radius-v").textContent = t("{n} mm", { n: s.radius.toLocaleString(uiLang) });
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
  const renderColours = () => $("#colours").replaceChildren(...ROLES.map(r => h("div", { class: "colour-row" },
    h("span", {}, t(r.label)),
    h("div", { class: "dots" }, COLOURS.map(c => h("button", {
      "data-role": r.id, "data-v": c.hex, title: t(c.name), "aria-label": t(c.name), style: { background: c.hex },
      onclick: () => { S().colors[r.id] = c.hex; sync(); applyPageStyle(); saveProject(); },
    }))))));
  renderColours();
  sync(); // mark the current colours now that the squares exist

  const syncUiLang = () => $$<HTMLButtonElement>("#ui-lang button").forEach(b => {
    b.classList.toggle("on", b.dataset.v === uiLang);
    b.setAttribute("aria-checked", String(b.dataset.v === uiLang));
  });
  $$<HTMLButtonElement>("#ui-lang button").forEach(b => b.addEventListener("click", async () => {
    setUiLang(b.dataset.v as UiLang);
    syncUiLang();
    $("#save-state").textContent = "";
    showBuildInfo(); renderCats(); renderColours(); syncEventForm();
    await fillCountries(); await fillRegions();
    sync(); render();
  }));
  syncUiLang();
  bindEvents(() => { render(); saveProject(); });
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
    const msg = $("#pdf-msg");
    try {
      const wanted = +$<HTMLSelectElement>("#dpi").value;
      const used = await downloadPdf(wanted, (d, n) => setText(pdfBtn, d < n ? t("Rendering {i} / {n}…", { i: d + 1, n }) : t("Saving…")));
      setText(msg, used < wanted
        ? t("Saved at {dpi} dpi, the most this device can render for this paper size.", { dpi: used })
        : t("Print gives the sharpest PDF: choose “Save as PDF” as the printer and margins “None”. Download PDF renders pages as images at the chosen dpi."));
    } catch (e) {
      console.error(e);
      setText(msg, t("PDF download failed: {error} — use Print → Save as PDF instead.", { error: (e as Error).message }));
    } finally {
      pdfBtn.disabled = false; setText(pdfBtn, t("Download PDF"));
    }
  });

  const zoom = $<HTMLInputElement>("#zoom");
  zoomControl = (manualValue?: number) => {
    if (isMobile()) { // always fits; keep the zoom chosen for the desktop layout
      // turning the phone changes the page size: stay at the same place in the calendar
      const main = $("#main"), place = main.scrollTop / main.scrollHeight;
      const style = document.documentElement.style, z = String(fitPercent() / 100);
      if (style.getPropertyValue("--zoom") === z) return;
      style.setProperty("--zoom", z);
      main.scrollTop = place * main.scrollHeight;
      $("#pages .frame.sel")?.scrollIntoView({ block: "nearest" });
      return;
    }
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
  new ResizeObserver(() => { if (fitMode || isMobile()) zoomControl(); }).observe($("#main"));
  zoomControl();
  document.addEventListener("keydown", e => { if (e.key === "Escape" && selected) select(null); });
}

// ------------------------------------------------------------------ boot

async function boot() {
  translateStatic();
  bindProjectFile();
  bindTheme();
  showBuildInfo();
  setSaveListener(s => { 
    const el = $("#save-state");
    if (el.classList.contains("toast")) return; // let the message be read; it clears itself
    el.style.color = ""; el.textContent = s;
  });
  setChangeHandler(render);
  setSelectHandler(renderSheet);
  bindMobile(() => { zoomControl(); render(); });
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
    state.project.settings.events = sanitizeEvents(state.project.settings.events);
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
  document.body.prepend(h("pre", { style: { color: "red", padding: "20px" } }, t("Failed to start: {error}", { error: (e as Error).message })));
});

// ------------------------------------------------------------------ project file (.zip)

function bindProjectFile() {
  const saveBtn = $<HTMLButtonElement>("#save-project");
  saveBtn.addEventListener("click", async () => {
    saveBtn.disabled = true;
    status(t("packing project…"));
    try { status(t("saved {name}", { name: await saveProjectFile() })); }
    catch (err) { console.error(err); status(t("could not save the project")); }
    finally { saveBtn.disabled = false; }
  });
  const input = $<HTMLInputElement>("#open-file");
  input.addEventListener("change", async () => {
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    if (state.photos.size && !confirm(t("Open \"{name}\"?\n\nThis replaces the current calendar and its pictures in this browser. Save the current one first if you want to keep it.", { name: file.name }))) return;
    status(t("opening project…"));
    try { await openProjectFile(file); }
    catch (err) { alert((err as Error).message || t("Could not open the project.")); status(t("could not open the project")); }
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
      title: __BUILD_DIRTY__ ? `${sha}\n${t("built with uncommitted changes")}` : sha,
    }, short),
    ` · ${__BUILD_DATE__}`,
  );
}
