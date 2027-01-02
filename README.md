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
| **Best (recommended)** | **49** | One for the cover, then **4 per month**. This is also the most that fits; extra pictures stay unused in the tray. |
| Minimum | **12** | One per month. If you have fewer, some pictures are used twice. |
| In between | 13–48 | Works fine: the app spreads pictures evenly, with 1–4 per month. |

## Features

- **On a phone**: the same app with tabs at the bottom (Calendar, Photos, Settings, Export).
  - Tap a frame, then tap a photo in the strip to place it. The buttons above the strip zoom, reset, swap, clear or delete.
  - While a frame is selected, drag to move the crop and pinch to zoom. Otherwise a swipe scrolls through the months.
  - Open / Save project, language and theme are under **⋯**.
  - On touch devices, Download PDF uses slightly less than 300 dpi for A3 and Tabloid, because iOS limits the image size.
- **Adding photos**: use **Add photos**, **Folder**, or drop files anywhere on the page.
  - Drop files **onto a frame** to place them there: the first goes into that frame, the rest into empty frames on the same page, and any others wait among the thumbnails.
  - The first pictures added to a new calendar are arranged automatically. After that, new pictures wait among the thumbnails and your layout is never changed unless you press **Auto-arrange**.
  - JPEG, PNG, WebP and GIF work everywhere. iPhone HEIC also works: Safari decodes it natively, and other browsers use a converter that is only downloaded when needed.
  - On import, each picture is rotated according to its EXIF orientation and shrunk to at most 3600 px on the long side. That is enough for 300 dpi on A4.
- **Automatic layout**: a picture with an EXIF date goes on the month it was taken in (or the nearest month with room). For each page, the app picks the layout and picture order that crops the least.
- **Editing**:
  - Drag a thumbnail onto a frame, or click a frame and then a thumbnail.
  - Drag inside a frame to change the crop.
  - To zoom, select a frame and scroll, or pinch / ⌘-scroll.
  - Drag **⠿** onto another frame to swap the two pictures.
  - Above each page, use **layout ◀ ▶**, **+ / − frame** and **fit**.
- **Public holidays** come from [`date-holidays`](https://github.com/commenthol/date-holidays), with names in your chosen language where the data has them. They are shown in **red**.
  - Countries offered: all of Europe (44) plus the US, Canada, Australia, New Zealand, Brazil, Argentina, Mexico, Israel and Türkiye — edit `COUNTRY_GROUPS` in `src/holidays.ts` to change the list.
  - The calendar language sets the text printed on the calendar. Country names follow the interface language; region names are in English.
  - Languages: Ukrainian, English, German, French, Italian, Spanish, Polish, Romanian, Dutch and Portuguese.
  - **Ukraine** uses its own list in `src/ukraine.ts`, taken from the Labour Code of Ukraine, Article 73 (2023 version), because the `date-holidays` data for Ukraine is outdated (it lists 2 January and 9 May). Moved days off are labelled "перенесено". They are off by default, because under martial law holidays stay working days.
  - Russia and Belarus, and the Russian and Belarusian languages, are not offered.
  - Choose which categories to show: public, bank, school, optional, observance.
  - **Moved days off** (an extra day off when a holiday falls on a weekend; «перенесено») can be turned on or off.
- **Interface language**: Ukrainian or English, switched with **УКР / EN** in the top bar. The first visit follows the browser's language. All interface text is in `src/i18n.ts`, keyed by the English text; a string used in code without a translation fails `npm run build`.
- **Default locality: Ukraine.** Ukrainian holidays and names, Monday first, Greek Catholic calendar.
- **Christian holidays** are optional. Church feasts show in **pink**, fasting periods get a **purple** tint and bar, and single fast days get a purple dot.
  - Choose **Great feasts only**, or **Every day**, which adds the saint of the day from a built-in list (`src/saints.ts`): the Byzantine menologion for Greek Catholic and Orthodox, and the General Roman Calendar memorials for Roman Catholic. Names are in Ukrainian or English. The list was compiled by hand, so it is worth a proofread for local customs.
  - *Greek Catholic (new calendar, UGCC 2023)*: fixed feasts on Gregorian dates, Eastern Easter. Fasts: Great Lent, the Apostles' fast, the Dormition fast and the Nativity fast.
  - *Orthodox (OCU, new calendar since 1 Sept 2023)*: the same Byzantine great feasts, Eastern Easter and fasts as the Greek Catholic calendar; Christmas on 25 December.
  - *Roman Catholic*: Western Easter. Fasts: Lent and Advent.
- **Birthdays & events**: add your own under **Birthdays & events**. Their names are always written in the day cells, in **blue** by default. Click one in the list to edit it.
  - A birthday repeats every year. With a birth year, the calendar also shows the age reached that year, e.g. "Sofia (10)".
  - An event with a year appears only in that year; without one, it repeats every year.
  - Yearly dates on 29 February appear on the 28th in other years.
  - They are saved in the browser and in the project `.zip`.
- **Colours**: holiday, feast, fasting, weekend and own events each use one colour from a fixed set of **16 matching colours** (`src/palettes.ts`). The set is based on the base16 *Tomorrow* theme, with pink, plum, leaf and indigo added in the same style.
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

## Binder (holes & hanger)

Wall calendars are printed on full sheets, then punched and bound by the printer. With **Room for binder** on (the default, under Sections) every page keeps a **16 mm top margin** (more on A3) for the wire-O holes and the half-moon hanger cut-out, so they never cut into the photos. The preview draws the holes and the cut-out in grey — hover them for an explanation. They are never printed or exported.

Switch it off if the calendar won't be bound: the photos then start at the normal page margin.

## Saving a project

Your work is kept in this browser automatically. To keep it safely or move it to another computer, use **Save project** in the top bar. It downloads one `.zip` file:

```
project.json        settings, pages, layouts and crops, photo list
images/<id>.jpg     the pictures (up to 3600 px on the long side)
thumbs/<id>.jpg     small previews
```

**Open project** loads such a zip back. It replaces the calendar and pictures currently in the browser. Everything happens locally; nothing is uploaded.

## Code

| File | Purpose |
|---|---|
| `src/main.ts` | Settings panel, photo tray, start-up |
| `src/mobile.ts`, `src/mobile.css` | Phone layout: tabs, ⋯ menu, sheet for the selected frame |
| `src/render.ts` | Rendering pages and editing photos in frames |
| `src/layout.ts` | Page geometry, layout templates, automatic arrangement |
| `src/church.ts` | Easter calculations, feasts and fasts |
| `src/saints.ts` | Saints of the day for both traditions |
| `src/binding.ts` | Binder margin and punch guide |
| `src/projectfile.ts` | Save / open a project as a .zip (fflate) |
| `src/palettes.ts` | The 16-colour set (base16 Tomorrow) |
| `src/holidays.ts` | Wrapper around `date-holidays` |
| `src/photos.ts` | Import, EXIF date, HEIC support, IndexedDB storage, sample pictures |
| `src/pdf.ts` | Direct PDF download (modern-screenshot + jsPDF) |

## License

Copyright © 2026 Mykola Lev (verbalius). Original idea by Mykola Lev.

Photo Calendar Creator is **source-available for noncommercial use only**, under the **PolyForm Noncommercial License 1.0.0** — see [LICENSE](LICENSE).

In short: you may use, study, change and share it for noncommercial purposes, such as making a calendar for yourself or your family. You may **not** sell it, repackage it into a paid product or service, or otherwise use it commercially. Anyone you pass a copy to must also get the license terms and its `Required Notice` lines. For commercial use, ask the author for a separate license.

Third-party libraries and fonts keep their own licenses: MIT, ISC and Apache-2.0 for the libraries, SIL OFL-1.1 for the fonts; the holiday data in `date-holidays` is CC BY-SA 4.0.
