# Photo Calendar Creator

A static web app (TypeScript + Vite) for making a printable photo wall calendar: a cover plus 12 month pages, with holidays, church feasts and fasting periods.
It runs entirely in the browser and can be hosted on GitHub Pages. Your photos are **never uploaded**: they are stored in your own browser (IndexedDB).

## Develop

```bash
npm install
npm run dev        # http://localhost:5173
```

```bash
npm run build      # static site in dist/
```

## Deploy to GitHub Pages

1. Push this folder to a GitHub repository, on the `main` branch.
2. In the repository, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. Every push to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes it to `https://<user>.github.io/<repo>/`. Asset paths are relative, so any repository name works.

## How many pictures?

| | Pictures | Why |
|---|---|---|
| Minimum | **12** | One per month. If you have fewer, some pictures are used twice. |
| Ideal | **13–37** | One for the cover, then 1–3 per month. |
| Maximum | **49** | One for the cover, then 4 per month. Any extra pictures stay unused in the tray. |

## Features

- **Adding photos**: use **Add photos**, **Folder**, or drop files anywhere on the page.
  - JPEG, PNG, WebP and GIF work everywhere. iPhone HEIC also works: Safari decodes it natively, and other browsers use a converter that is only downloaded when needed.
  - On import, each picture is rotated according to its EXIF orientation and shrunk to at most 3600 px on the long side. That is enough for 300 dpi on A4.
- **Automatic layout**: a picture with an EXIF date goes on the month it was taken in (or the nearest month with room). For each page, the app picks the layout and picture order that crops the least.
- **Editing**:
  - Drag a thumbnail onto a frame, or click a frame and then a thumbnail.
  - Drag inside a frame to change the crop.
  - To zoom, select a frame and scroll, or pinch / ⌘-scroll.
  - Drag **⠿** onto another frame to swap the two pictures.
  - Above each page, use **layout ◀ ▶**, **+ / − frame** and **fit**.
- **Public holidays** come from [`date-holidays`](https://github.com/commenthol/date-holidays): about 200 countries and their regions, with names in your chosen language where the data has them. They are shown in **red**.
  - Choose which categories to show: public, bank, school, optional, observance.
  - **Substitute days** (an extra day off when a holiday falls on a weekend) can be turned on or off.
- **Default locality: Ukraine.** Ukrainian holidays and names, Monday first, Greek Catholic calendar.
- **Christian holidays** are optional. Church feasts show in **pink**, fasting periods get a **purple** tint and bar, and single fast days get a purple dot.
  - Choose **Great feasts only**, or **Every day**, which adds the saint of the day from a built-in list (`src/saints.ts`): the Byzantine menologion for Greek Catholic, and the General Roman Calendar memorials for Roman Catholic. Names are in Ukrainian or English. The list was compiled by hand, so it is worth a proofread for local customs.
  - *Greek Catholic (new calendar, UGCC 2023)*: fixed feasts on Gregorian dates, Eastern Easter. Fasts: Great Lent, the Apostles' fast, the Dormition fast and the Nativity fast.
  - *Roman Catholic*: Western Easter. Fasts: Lent and Advent.
- **Colours**: pick one of **16 palettes** (`src/palettes.ts`). Each sets matching holiday, feast, fasting and weekend colours.
- **Options**:
  - Monday or Sunday first.
  - Language for month and day names.
  - Fonts: **Inter, JetBrains Mono, Liberation Sans / Serif / Mono**. The fonts are bundled with the app, so it does not depend on Google Fonts. If Liberation is not installed, its metric-compatible versions (Arimo, Tinos, Cousine) are used.
  - Paper: **A4** (default), A3, A5, Letter, Legal or Tabloid.
  - Photo-area height, spacing, corner radius, the cover page and its title.
- **Output**:
  - **Print… / Save as PDF**: opens the browser's print dialog with the paper size and zero margins already set. Choosing "Save as PDF" there gives a sharp vector PDF.
  - **Download PDF**: renders each page as an image at 150–300 dpi and downloads the PDF directly.

Your work is saved automatically in the browser. To start over, use **Remove all photos** or **↻ Auto-arrange**.

## Code

| File | Purpose |
|---|---|
| `src/main.ts` | Settings panel, photo tray, start-up |
| `src/render.ts` | Rendering pages and editing photos in frames |
| `src/layout.ts` | Page geometry, layout templates, automatic arrangement |
| `src/church.ts` | Easter calculations, feasts and fasts |
| `src/saints.ts` | Saints of the day for both traditions |
| `src/palettes.ts` | The 16 colour palettes |
| `src/holidays.ts` | Wrapper around `date-holidays` |
| `src/photos.ts` | Import, EXIF date, HEIC support, IndexedDB storage, sample pictures |
| `src/pdf.ts` | Direct PDF download (modern-screenshot + jsPDF) |
