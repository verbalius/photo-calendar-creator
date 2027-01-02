/* Direct PDF download: each page is rendered at print resolution and placed in a PDF
 * of the exact paper size. (The Print button gives a vector PDF via the browser instead.) */

import { renderPage } from "./render";
import { PAPERS, state } from "./state";

const MM_PER_PX = 25.4 / 96;
/** iOS refuses a canvas above 16.7 million pixels; stay a little below on touch devices. */
const MAX_TOUCH_PIXELS = 16_000_000;

/** The resolution this device can render for the chosen paper: `dpi`, or less for large paper. */
function possibleDpi(dpi: number) {
  if (!matchMedia("(pointer: coarse)").matches) return dpi;
  const [W, H] = PAPERS[state.project.settings.paper];
  return Math.min(dpi, Math.floor(Math.sqrt(MAX_TOUCH_PIXELS / ((W / 25.4) * (H / 25.4)))));
}

/** Returns the resolution used, which can be lower than asked for. */
export async function downloadPdf(wantedDpi: number, onProgress: (done: number, total: number) => void): Promise<number> {
  const dpi = possibleDpi(wantedDpi);
  const [{ domToCanvas }, { jsPDF }] = await Promise.all([import("modern-screenshot"), import("jspdf")]);
  const S = state.project.settings;
  const [W, H] = PAPERS[S.paper];
  const pages = [...Array(13).keys()].filter(p => p > 0 || S.cover);

  // Off-screen stage with unzoomed pages.
  const stage = document.createElement("div");
  stage.className = "export-stage";
  document.body.append(stage);
  await document.fonts.ready;

  const pdf = new jsPDF({ unit: "mm", format: [W, H], orientation: W > H ? "landscape" : "portrait", compress: true });
  try {
    for (let i = 0; i < pages.length; i++) {
      onProgress(i, pages.length);
      const el = renderPage(pages[i], false);
      stage.replaceChildren(el);
      await Promise.all([...el.querySelectorAll("img")].map(img => img.decode().catch(() => {})));
      const scale = dpi / 96;
      const canvas = await domToCanvas(el, {
        scale, backgroundColor: "#ffffff",
        width: Math.round(W / MM_PER_PX), height: Math.round(H / MM_PER_PX),
      });
      const data = canvas.toDataURL("image/jpeg", 0.92);
      if (i > 0) pdf.addPage([W, H], W > H ? "landscape" : "portrait");
      pdf.addImage(data, "JPEG", 0, 0, W, H, undefined, "FAST");
      canvas.width = canvas.height = 0; // free memory early
    }
    onProgress(pages.length, pages.length);
    pdf.save(`calendar-${S.year}.pdf`);
    return dpi;
  } finally {
    stage.remove();
  }
}
