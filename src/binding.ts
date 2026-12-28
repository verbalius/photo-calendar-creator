/* Binder (wire-O wall-calendar binding with a hanger).
 * Printers print full sheets and then punch them, so with the binder on, every page keeps a
 * top margin for the punched holes and the half-moon hanger cut-out. In the preview grey
 * holes and the cut-out outline show where they go; it is never printed or exported. Sizes are real mm. */

import { t } from "./i18n";

const NS = "http://www.w3.org/2000/svg";
const HOLE_Y = 5;          // centre of the punched holes, from the paper edge
const HOLE = 4;            // square hole side
const PITCH = 8.47;        // 3:1 wire-O pitch: three holes per inch
const NOTCH_R = 11;        // hanger cut-out radius
export const BINDING_CLEARANCE = 16; // top margin that keeps photos clear of holes and cut-out

function el<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  return e;
}

/** Grey punch guide (holes + hanger cut-out) for a page `W` mm wide whose top margin is `MT` mm. */
export function renderPunchGuide(W: number, MT: number): SVGSVGElement {
  const svg = el("svg", {
    class: "punch-guide", viewBox: `0 0 ${W} ${MT}`, width: `${W}mm`, height: `${MT}mm`,
    "aria-label": t("Binder area: punched holes and hanger cut-out"),
  });
  const cx = W / 2, edge = 6; // holes stop ~6 mm from the sides
  // hover target: the whole margin band
  svg.append(el("rect", { class: "pg-hit", x: 0, y: 0, width: W, height: MT }));
  // the punched holes, at their real size and pitch, skipping the cut-out
  const n = Math.floor((W - 2 * edge) / PITCH) + 1;
  const start = (W - (n - 1) * PITCH) / 2;
  for (let i = 0; i < n; i++) {
    const x = start + i * PITCH;
    if (Math.abs(x - cx) < NOTCH_R + HOLE) continue;
    svg.append(el("rect", { class: "pg-hole", x: x - HOLE / 2, y: HOLE_Y - HOLE / 2, width: HOLE, height: HOLE, rx: 0.5 }));
  }
  // hanger cut-out outline
  svg.append(el("path", {
    class: "pg-notch",
    d: `M ${cx - NOTCH_R} 0 A ${NOTCH_R} ${NOTCH_R} 0 0 0 ${cx + NOTCH_R} 0`,
  }));
  return svg;
}
