/* Save / open a whole project as one .zip file:
 *   project.json       settings, pages (layouts, crops) and photo list
 *   images/<id>.jpg    the pictures (as stored in this browser, max 3600 px)
 *   thumbs/<id>.jpg    small previews, so opening is instant
 * The zip is made and read entirely in the browser; nothing is uploaded. */

import { strFromU8, strToU8, unzip, zip } from "fflate";
import type { Zippable } from "fflate";
import { getMany, set, setMany } from "idb-keyval";
import { t } from "./i18n";
import { removeAllPhotos } from "./photos";
import { state } from "./state";
import type { PhotoMeta, Project } from "./state";

const FORMAT = "photo-calendar-creator";
const VERSION = 1;

interface ProjectFile {
  format: typeof FORMAT;
  version: number;
  savedAt: string;
  project: Project;
  photos: (PhotoMeta & { image: string; thumb: string })[];
}

const zipAsync = (files: Zippable) =>
  new Promise<Uint8Array>((ok, fail) => zip(files, { level: 0 }, (e, d) => (e ? fail(e) : ok(d))));
const unzipAsync = (data: Uint8Array) =>
  new Promise<Record<string, Uint8Array>>((ok, fail) => unzip(data, (e, d) => (e ? fail(e) : ok(d))));

const safeName = (s: string) => s.trim().replace(/[\\/:*?"<>|]+/g, "").replace(/\s+/g, " ") || "calendar";

/** Build the zip and download it. Returns the file name. */
export async function saveProjectFile(): Promise<string> {
  const metas: PhotoMeta[] = [...state.photos.values()].map(({ url: _u, thumbUrl: _t, ...m }) => m);
  const blobs = await getMany<Blob | undefined>(metas.flatMap(m => ["img:" + m.id, "thumb:" + m.id]));

  const files: Zippable = {};
  const photos: ProjectFile["photos"] = [];
  for (let i = 0; i < metas.length; i++) {
    const img = blobs[2 * i], thumb = blobs[2 * i + 1];
    if (!img || !thumb) continue;
    const m = metas[i];
    const image = `images/${m.id}.jpg`, th = `thumbs/${m.id}.jpg`;
    files[image] = new Uint8Array(await img.arrayBuffer());
    files[th] = new Uint8Array(await thumb.arrayBuffer());
    photos.push({ ...m, image, thumb: th });
  }
  const doc: ProjectFile = {
    format: FORMAT, version: VERSION, savedAt: new Date().toISOString(),
    project: structuredClone(state.project), photos,
  };
  files["project.json"] = strToU8(JSON.stringify(doc, null, 2));

  const data = await zipAsync(files);
  const s = state.project.settings;
  const name = `${safeName(s.title || "Calendar")} ${s.year}.zip`;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data as BlobPart], { type: "application/zip" }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  return name;
}

/** Read a project zip and store it in this browser, replacing the current project.
 *  The page reloads afterwards so everything starts from the saved state. */
export async function openProjectFile(file: File): Promise<void> {
  let entries: Record<string, Uint8Array>;
  try { entries = await unzipAsync(new Uint8Array(await file.arrayBuffer())); }
  catch { throw new Error(t("This file is not a .zip archive.")); }

  const json = entries["project.json"];
  if (!json) throw new Error(t("No project.json inside — this zip was not saved by Photo Calendar Creator."));
  let doc: ProjectFile;
  try { doc = JSON.parse(strFromU8(json)); }
  catch { throw new Error(t("project.json is damaged.")); }
  if (doc.format !== FORMAT || !doc.project?.settings || !Array.isArray(doc.project.pages))
    throw new Error(t("project.json is not a Photo Calendar Creator project."));
  if (doc.version > VERSION) throw new Error(t("This project was saved by a newer version of the app."));

  const jpeg = (b: Uint8Array) => new Blob([b as BlobPart], { type: "image/jpeg" });
  const metas: PhotoMeta[] = [];
  const writes: [string, Blob][] = [];
  for (const p of doc.photos || []) {
    const img = entries[p.image], thumb = entries[p.thumb];
    if (!img || !thumb || !/^[\w-]+$/.test(p.id)) continue; // skip missing or odd entries
    const { image: _i, thumb: _t, ...m } = p;
    metas.push(m);
    writes.push(["img:" + p.id, jpeg(img)], ["thumb:" + p.id, jpeg(thumb)]);
  }

  await removeAllPhotos();
  await setMany(writes);
  await set("photos", metas);
  await set("project", doc.project); // boot() sanitises settings and drops slots with missing photos
  location.reload();
}
