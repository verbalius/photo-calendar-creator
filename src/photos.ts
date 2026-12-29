/* Importing pictures. Everything stays in this browser (IndexedDB); nothing is uploaded. */

import { del, delMany, get, getMany, set, setMany } from "idb-keyval";
import { t } from "./i18n";
import { state } from "./state";
import type { Photo, PhotoMeta } from "./state";

const INDEX_KEY = "photos";
const MAX_SIDE = 3600;   // enough for A3 at ~250 dpi, A4 at 300 dpi
const THUMB_SIDE = 360;
export const ACCEPT = "image/*,.heic,.heif";

// ------------------------------------------------------------------ EXIF date (JPEG)

/** Read DateTimeOriginal (or DateTime) from a JPEG's EXIF block. Returns YYYY-MM-DD or null. */
export function exifDate(buf: ArrayBuffer): string | null {
  const v = new DataView(buf);
  if (v.byteLength < 4 || v.getUint16(0) !== 0xffd8) return null;
  let off = 2;
  while (off + 4 < v.byteLength) {
    const marker = v.getUint16(off);
    const len = v.getUint16(off + 2);
    if (marker === 0xffe1 && v.getUint32(off + 4) === 0x45786966) return readTiff(v, off + 10);
    if ((marker & 0xff00) !== 0xff00 || marker === 0xffda) break;
    off += 2 + len;
  }
  return null;
}

function readTiff(v: DataView, tiff: number): string | null {
  const le = v.getUint16(tiff) === 0x4949;
  const u16 = (o: number) => v.getUint16(tiff + o, le);
  const u32 = (o: number) => v.getUint32(tiff + o, le);
  const ascii = (o: number, n: number) => {
    let s = "";
    for (let i = 0; i < n && tiff + o + i < v.byteLength; i++) s += String.fromCharCode(v.getUint8(tiff + o + i));
    return s;
  };
  const findTag = (ifd: number, tag: number): number | null => {
    if (tiff + ifd + 2 > v.byteLength) return null;
    const n = u16(ifd);
    for (let i = 0; i < n; i++) {
      const e = ifd + 2 + i * 12;
      if (u16(e) === tag) return e;
    }
    return null;
  };
  const toIso = (s: string) => {
    const m = /^(\d{4}):(\d{2}):(\d{2})/.exec(s);
    return m && m[1] !== "0000" ? `${m[1]}-${m[2]}-${m[3]}` : null;
  };
  try {
    const ifd0 = u32(4);
    const exifPtr = findTag(ifd0, 0x8769);
    if (exifPtr != null) {
      const e = findTag(u32(exifPtr + 8), 0x9003);
      if (e != null) { const d = toIso(ascii(u32(e + 8), 19)); if (d) return d; }
    }
    const e = findTag(ifd0, 0x0132);
    if (e != null) return toIso(ascii(u32(e + 8), 19));
  } catch { /* malformed EXIF */ }
  return null;
}

// ------------------------------------------------------------------ decoding / resizing

const isHeic = (f: File) => /\.(heic|heif)$/i.test(f.name) || /hei[cf]/i.test(f.type);

async function decode(blob: Blob, heic: boolean): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(blob, { imageOrientation: "from-image" });
  } catch (err) {
    if (!heic) throw err;
    // Chrome/Firefox cannot decode HEIC natively; convert in JS (loaded only when needed).
    const heic2any = (await import("heic2any")).default;
    const jpeg = (await heic2any({ blob, toType: "image/jpeg", quality: 0.92 })) as Blob;
    return createImageBitmap(jpeg, { imageOrientation: "from-image" });
  }
}

async function resized(bmp: ImageBitmap, maxSide: number, quality: number): Promise<{ blob: Blob; w: number; h: number }> {
  const s = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * s), h = Math.round(bmp.height * s);
  const canvas = new OffscreenCanvas(w, h);
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bmp, 0, 0, w, h);
  return { blob: await canvas.convertToBlob({ type: "image/jpeg", quality }), w, h };
}

const toLocalIso = (t: number) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

function hashId(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return "p" + (h >>> 0).toString(36);
}

// ------------------------------------------------------------------ public API

export async function loadStoredPhotos(): Promise<void> {
  const index = (await get<PhotoMeta[]>(INDEX_KEY)) || [];
  const blobs = await getMany<Blob | undefined>(index.flatMap(m => ["img:" + m.id, "thumb:" + m.id]));
  state.photos.clear();
  index.forEach((m, i) => {
    const img = blobs[2 * i], thumb = blobs[2 * i + 1];
    if (img && thumb) state.photos.set(m.id, { ...m, url: URL.createObjectURL(img), thumbUrl: URL.createObjectURL(thumb) });
  });
}

const writeIndex = () => set(INDEX_KEY, [...state.photos.values()].map(({ url: _u, thumbUrl: _t, ...m }) => m));

/** Import files. Returns the ids of all readable pictures (also those imported before), how many
 *  are new, and the names that failed. */
export async function importFiles(files: File[], onProgress?: (done: number, total: number) => void) {
  const images = files.filter(f => f.type.startsWith("image/") || isHeic(f));
  const failed: string[] = [];
  const ids: string[] = [];
  let added = 0;
  for (let i = 0; i < images.length; i++) {
    const f = images[i];
    onProgress?.(i, images.length);
    const id = hashId(`${f.name}|${f.size}|${f.lastModified}`);
    if (state.photos.has(id)) { ids.push(id); continue; }
    try {
      const buf = await f.arrayBuffer();
      const exif = exifDate(buf);
      const bmp = await decode(new Blob([buf], { type: f.type }), isHeic(f));
      const full = await resized(bmp, MAX_SIDE, 0.92);
      const thumb = await resized(bmp, THUMB_SIDE, 0.8);
      bmp.close();
      await setMany([["img:" + id, full.blob], ["thumb:" + id, thumb.blob]]);
      state.photos.set(id, {
        id, name: f.name, w: full.w, h: full.h,
        taken: exif || toLocalIso(f.lastModified), dated: !!exif,
        url: URL.createObjectURL(full.blob), thumbUrl: URL.createObjectURL(thumb.blob),
      });
      ids.push(id);
      added++;
    } catch (e) {
      console.warn("Could not import", f.name, e);
      failed.push(f.name);
    }
  }
  onProgress?.(images.length, images.length);
  await writeIndex();
  return { ids, added, failed };
}

export async function removePhoto(id: string) {
  const p = state.photos.get(id);
  if (!p) return;
  URL.revokeObjectURL(p.url); URL.revokeObjectURL(p.thumbUrl);
  state.photos.delete(id);
  await delMany(["img:" + id, "thumb:" + id]);
  await writeIndex();
}

export async function removeAllPhotos() {
  const ids = [...state.photos.keys()];
  for (const p of state.photos.values()) { URL.revokeObjectURL(p.url); URL.revokeObjectURL(p.thumbUrl); }
  state.photos.clear();
  await delMany(ids.flatMap(id => ["img:" + id, "thumb:" + id]));
  await del(INDEX_KEY);
}

/** Generate colourful placeholder pictures so the app can be tried without real photos. */
export async function makeSamplePhotos(count = 19): Promise<File[]> {
  const shapes: [number, number][] = [[1800, 1200], [1200, 1800], [1600, 1200], [1400, 1400], [2000, 1000]];
  const palettes = [
    ["#264653", "#2a9d8f", "#e9c46a", "#f4a261", "#e76f51"], ["#355070", "#6d597a", "#b56576", "#e56b6f", "#eaac8b"],
    ["#0b3954", "#087e8b", "#bfd7ea", "#ff5a5f", "#c81d25"], ["#283618", "#606c38", "#fefae0", "#dda15e", "#bc6c25"],
    ["#03045e", "#0077b6", "#00b4d8", "#90e0ef", "#caf0f8"], ["#5f0f40", "#9a031e", "#fb8b24", "#e36414", "#0f4c5c"],
  ];
  const files: File[] = [];
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const year = new Date().getFullYear();
  for (let i = 0; i < count; i++) {
    const [w, h] = shapes[i % shapes.length];
    const pal = palettes[i % palettes.length];
    const c = new OffscreenCanvas(w, h);
    const ctx = c.getContext("2d")!;
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, pal[0]); g.addColorStop(1, pal[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let k = 0; k < 9; k++) {
      ctx.globalAlpha = 0.55 + rnd() * 0.4;
      ctx.fillStyle = pal[2 + (k % 3)];
      ctx.beginPath();
      ctx.arc(rnd() * w, rnd() * h, (0.08 + rnd() * 0.25) * Math.min(w, h), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = "rgba(255,255,255,.85)";
    ctx.font = `600 ${Math.round(h / 14)}px Inter, sans-serif`;
    ctx.fillText(t("Sample {n}", { n: i + 1 }), w * 0.05, h * 0.92);
    const blob = await c.convertToBlob({ type: "image/jpeg", quality: 0.85 });
    // Spread "taken" dates over the year via lastModified (no EXIF in canvas output).
    const lastModified = new Date(year, i % 12, 10 + (i % 15)).getTime();
    files.push(new File([blob], `sample-${String(i + 1).padStart(2, "0")}.jpg`, { type: "image/jpeg", lastModified }));
  }
  return files;
}
