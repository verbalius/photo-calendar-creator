/* The phone layout: bottom tabs, the ⋯ menu, and the sheet with tools and photos for the selected
 * frame. The looks are in src/mobile.css; on wider screens none of this is visible. */

import { $, $$, h, isMobile, MOBILE } from "./dom";
import { t } from "./i18n";
import type { Key } from "./i18n";
import { clearSlot, placePhoto, removeSlot, resetCrop, select, selected, swapping, toggleSwap, zoomSlot } from "./render";
import { state } from "./state";

export type Tab = "calendar" | "photos" | "settings" | "export";
let tab: Tab = "calendar";
const scrolled: Partial<Record<Tab, number>> = {}; // the three panel tabs share one scrolling element

/** Controls that live elsewhere in the phone layout. Moving them keeps their listeners and state. */
const MOVES: [string, string][] = [
  [".project-actions", "#more-menu"], ["#ui-lang", "#more-menu"], ["#theme", "#more-menu"],
  ["#print", "#sec-export"], [".btn-group", "#sec-export"], ["#pdf-msg", "#sec-export"],
];

export function setTab(next: Tab) {
  const panel = $("#panel");
  scrolled[tab] = panel.scrollTop;
  tab = next;
  document.body.dataset.tab = tab;
  panel.scrollTop = scrolled[tab] ?? 0;
  $("#main").inert = isMobile() && tab !== "calendar"; // it stays laid out behind the panel
  $$<HTMLButtonElement>("#tabs button").forEach(b => {
    if (b.dataset.v === tab) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
  });
  renderSheet();
}

function openMenu(open: boolean) {
  $("#more-menu").hidden = !open;
  $("#more").setAttribute("aria-expanded", String(open));
}

/** `onLayout` runs when the window switches between the phone and the wide layout. */
export function bindMobile(onLayout: () => void) {
  const moves = MOVES.map(([from, to]) => {
    const el = $(from), home = document.createComment(from);
    el.before(home);
    return { el, home, to: $(to) };
  });
  const arrange = () => {
    for (const { el, home, to } of moves) if (isMobile()) to.append(el); else home.after(el);
    openMenu(false);
    setTab(tab);
  };
  arrange();
  matchMedia(MOBILE).addEventListener("change", () => {
    if (matchMedia("print").matches) return; // printing is not a layout change
    arrange(); onLayout();
  });

  $$<HTMLButtonElement>("#tabs button").forEach(b => b.addEventListener("click", () => setTab(b.dataset.v as Tab)));
  $("#sheet-done").addEventListener("click", () => select(null));

  const menu = $("#more-menu"), more = $("#more");
  more.addEventListener("click", () => openMenu(!!menu.hidden));
  document.addEventListener("pointerdown", e => {
    if (!menu.hidden && !menu.contains(e.target as Node) && !more.contains(e.target as Node)) openMenu(false);
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape") openMenu(false); });
  $("#save-project").addEventListener("click", () => openMenu(false));
  $("#open-file").addEventListener("change", () => openMenu(false));
}

let shownFor = ""; // the frame the sheet was last opened for

/** Show the sheet for the selected frame, or hide it. */
export function renderSheet() {
  const sheet = $("#sheet");
  const sl = selected && state.project.pages[selected.p]?.slots[selected.s];
  sheet.hidden = !(isMobile() && tab === "calendar" && sl);
  if (sheet.hidden || !selected || !sl) { shownFor = ""; return; }
  const { p, s } = selected;

  $("#sheet-hint").textContent = swapping ? t("Tap the frame to swap with") : t("Tap a photo to place it");
  const tool = (icon: string, label: Key, title: Key, onclick: () => void, needsPhoto = true) => h("button", {
    "aria-label": t(title), disabled: needsPhoto && !sl.photo, onclick,
    class: label === "Swap" && swapping ? "on" : "",
  }, h("b", {}, icon), h("span", {}, t(label)));
  $("#sheet-tools").replaceChildren(
    tool("−", "Smaller", "Zoom out", () => zoomSlot(sl, 1 / 1.15)),
    tool("+", "Larger", "Zoom in", () => zoomSlot(sl, 1.15)),
    tool("⟲", "Reset", "Reset crop", () => resetCrop(sl)),
    tool("⇄", "Swap", "Swap", toggleSwap),
    tool("✕", "Clear", "Clear photo", () => clearSlot(sl)),
    tool("🗑", "Delete", "Delete this frame", () => removeSlot(p, s), false),
  );
  $("#sheet-photos").replaceChildren(...[...state.photos.values()].map(m => h("button", {
    class: m.id === sl.photo ? "on" : "", "aria-label": m.name, onclick: () => placePhoto(p, s, m.id),
  }, h("img", { src: m.thumbUrl, alt: "" }))));

  // The sheet makes the preview shorter: keep the newly selected frame in sight.
  if (shownFor !== `${p},${s}`) {
    shownFor = `${p},${s}`;
    $(`#pages .frame[data-p="${p}"][data-s="${s}"]`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
}
