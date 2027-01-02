/* Hover / focus tooltips for the settings panel and page tools.
 * Texts are looked up by selector at hover time, so buttons that are re-rendered
 * (holiday types, colours, page tools) need no extra wiring. */

import { t } from "./i18n";
import type { Key } from "./i18n";

const CATEGORY_TIPS: Record<string, Key> = {
  public: "Official public holidays — days off for everyone. Shown in the holiday colour.",
  bank: "Bank holidays — banks and some offices close; most people still work.",
  school: "School holidays — schools are closed; not a general day off.",
  optional: "Optional holidays — employees may choose to take the day off.",
  observance: "Observances — commemorative days and notable dates; not days off.",
};

const COLOUR_TIPS: Record<string, Key> = {
  holiday: "{colour} for public holidays",
  feast: "{colour} for church feasts",
  fast: "{colour} for fasting days",
  weekend: "{colour} for weekends",
  event: "{colour} for birthdays and events",
};
const FONT_TIPS: Record<string, Key> = {
  "Inter": "Inter — clean modern sans-serif.",
  "JetBrains Mono": "JetBrains Mono — monospaced, technical look.",
  "Liberation Sans": "Liberation Sans — Arial-compatible sans-serif.",
  "Liberation Serif": "Liberation Serif — Times-compatible serif.",
  "Liberation Mono": "Liberation Mono — Courier-compatible monospace.",
};
const TOOL_TIPS: Record<string, Key> = {
  prev: "Previous layout for this page's frames.",
  next: "Next layout: change how the frames are arranged.",
  add: "Add a frame to this page (up to 4).",
  remove: "Remove the last frame from this page.",
  fit: "Pick the frame layout that crops these photos the least.",
};
const tipFrom = (tips: Record<string, Key>, id = "") => (id in tips ? t(tips[id]) : undefined);

/** A key is translated when shown; a function returns text that is already translated. */
const TIPS: [string, Key | ((el: HTMLElement) => string | undefined)][] = [
  // photos
  ["label:has(#file)", "Choose picture files (JPEG, PNG, HEIC…). They stay in this browser and are never uploaded."],
  ["label:has(#folder)", "Pick a whole folder; every picture in it is added."],
  ["#auto", "Re-place all pictures automatically: each goes to the month it was taken, and frame shapes are chosen to crop as little as possible. Your manual changes are replaced."],
  ["#samples", "Add generated sample pictures to try the app without your own photos."],
  ["#clear", "Remove every picture from this browser and empty all frames."],
  [".thumb", el => `${label(el)}\n\n${t("Drag onto a frame to place it, or click a frame and then this picture. The badge shows how many times it is used; outlined = unused.")}`],
  // calendar
  ["#year-prev", "Previous year"],
  ["#year-next", "Next year"],
  ["#year", "Type a year (1900–2099) and press Enter."],
  ["#country", "Whose public holidays to show. Ukraine uses the Labour Code (art. 73)."],
  ["#region", "Some countries have extra holidays in a state or region."],
  ["#lang", "Language of month names, weekdays and holiday names."],
  ["#weekstart button[data-v='1']", "Weeks start on Monday (ISO, most of Europe)."],
  ["#weekstart button[data-v='0']", "Weeks start on Sunday (US style)."],
  ["#categories .chip", el => {
    const tip = CATEGORY_TIPS[el.dataset.v || ""];
    return tip ? `${t(tip)} ${el.classList.contains("on") ? t("Click to hide.") : t("Click to show.")}` : undefined;
  }],
  // church
  ["#rite button[data-v='none']", "Don't show church feasts or fasts."],
  ["#rite button[data-v='greek']", "Ukrainian Greek Catholic calendar (new style since 2023): Eastern Easter, Great Lent and the other Byzantine fasts."],
  ["#rite button[data-v='orthodox']", "Orthodox Church of Ukraine (new calendar since 2023): same Byzantine great feasts, Eastern Easter and fasts as the Greek Catholic calendar, Christmas on 25 December."],
  ["#rite button[data-v='roman']", "Roman Catholic calendar: Western Easter, Lent and Advent."],
  ["#churchDetail button[data-v='great']", "Only the great feasts (Easter, Christmas, Theophany, the twelve great feasts…)."],
  ["#churchDetail button[data-v='daily']", "Also a saint or commemoration on every day, in small text."],
  [".colour-row button", el => {
    const tip = COLOUR_TIPS[el.dataset.role || ""];
    return tip ? t(tip, { colour: label(el) }) : undefined;
  }],
  // birthdays & events
  [".event-del", "Delete"],
  [".event-row.off .event-edit", "Not in this calendar's year, so it is not shown. Click to edit."],
  [".event-edit", "Click to edit."],
  // typography
  ["#font button", el => tipFrom(FONT_TIPS, el.dataset.v)],
  // layout
  ["#paper", "Page size for printing and PDF. Pages are portrait, one month per page."],
  ["#ratio", "How much of each page is photos; the rest is the month grid."],
  ["#gap", "Space between photos on the same page."],
  ["#radius", "Rounding of photo corners."],
  // sections
  ["label:has(#cover)", "Add a cover page with one big photo and the year."],
  ["label:has(#title)", "Text shown on the cover under the year (e.g. your family name)."],
  ["label:has(#binder)", "On: keep a 16 mm top margin for the printer's punched holes and the hanger cut-out, shown as grey holes in the preview (never printed). Off: no binder — photos start at the normal margin."],
  [".punch-guide", "Binder area — the printer punches these holes for the wire binding and cuts the half-moon for the hanger. Shown only in the preview, not printed."],
  ["label:has(#names)", "Write holiday and feast names inside the day cells."],
  ["label:has(#substitutes)", "When a holiday falls on a weekend, show the moved day off (перенесено) on the next working day."],
  // top bar
  ["#build", "App version, the commit it was built from (opens on GitHub) and the build date."],
  ["#ui-lang button", "Interface language. The language printed on the calendar is set separately, under Calendar."],
  ["#theme button[data-v='light']", "Light theme"],
  ["#theme button[data-v='auto']", "Automatic — follow the system's light or dark setting"],
  ["#theme button[data-v='dark']", "Dark theme. Calendar pages stay white, as they print."],
  ["#open-project", "Open a project .zip saved earlier. Replaces the current calendar and pictures in this browser."],
  ["#save-project", "Download the whole project — settings, layouts, crops and all pictures — as one .zip to continue later or on another computer."],
  ["#fit", "Fit a whole page into the preview (at most 100% — real size on big screens). Turns off when you drag the slider."],
  ["#zoom", "Preview zoom (does not affect printing)."],
  ["#print", "Open the print dialog. Pick “Save as PDF” and margins “None” for the sharpest PDF."],
  ["#pdf", "Render every page to images and download one PDF file."],
  ["#dpi", "Resolution of Download PDF: higher is sharper but larger."],
  // page tools
  [".page-tools button", el => tipFrom(TOOL_TIPS, el.dataset.tool)],
];

/** Native `title` text, moved aside so the browser's own tooltip does not double up. */
function label(el: HTMLElement) { return el.dataset.label ?? el.title; }
function stripTitles(el: HTMLElement) {
  for (let n: HTMLElement | null = el; n && n !== document.body; n = n.parentElement)
    if (n.title) { n.dataset.label = n.title; n.removeAttribute("title"); }
}

export function setupTooltips() {
  const tip = document.createElement("div");
  tip.className = "tip";
  tip.setAttribute("role", "tooltip");
  document.body.append(tip);
  let timer = 0, current: HTMLElement | null = null;

  const textFor = (el: Element): [HTMLElement, string] | null => {
    for (const [sel, tip] of TIPS) {
      const target = el.closest<HTMLElement>(sel);
      if (!target) continue;
      stripTitles(target);
      const text = typeof tip === "function" ? tip(target) : t(tip);
      if (text) return [target, text];
    }
    return null;
  };
  const hide = () => { clearTimeout(timer); current = null; tip.classList.remove("show"); };
  const show = (target: HTMLElement, text: string) => {
    tip.textContent = text;
    tip.classList.add("show");
    const r = target.getBoundingClientRect(), t = tip.getBoundingClientRect();
    let top = r.bottom + 8;
    if (top + t.height > innerHeight - 8) top = r.top - t.height - 8;
    const left = Math.min(Math.max(8, r.left + r.width / 2 - t.width / 2), innerWidth - t.width - 8);
    tip.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
  };
  const noHover = matchMedia("(hover: none)"); // on a touch screen a tap would leave the tip open
  const arm = (e: Event, delay: number) => {
    if (noHover.matches) return;
    const found = e.target instanceof Element ? textFor(e.target) : null; // HTML and SVG (punch guide)
    if (!found) { if (current) hide(); return; }
    if (found[0] === current) return;
    hide(); current = found[0];
    timer = window.setTimeout(() => show(...found), delay);
  };

  document.addEventListener("mouseover", e => arm(e, 450));
  document.addEventListener("focusin", e => { if ((e.target as HTMLElement).matches(":focus-visible")) arm(e, 150); });
  document.addEventListener("focusout", hide);
  document.addEventListener("pointerdown", hide);
  document.addEventListener("scroll", hide, true);
  document.addEventListener("keydown", e => { if (e.key === "Escape") hide(); });
}
