# Mobile layout: design and plan

**Why:** people have their photos on their phone and should be able to make the whole calendar there.
Before this, the settings panel (396 px) left the preview 0 px wide on a phone.

**Goals:** see, edit and export the calendar on a phone. **Non-goals:** changing the desktop layout,
the printed pages or the project format; a separate mobile site.

## Approaches

| Approach | Trade-off |
|---|---|
| **Same page, second layout under 900 px (chosen)** | One app; a few controls move between containers |
| Only shrink the desktop layout | Quick, but editing still needs a mouse |
| Separate mobile site | Two apps to maintain |

## Design

- Applies up to 900 px wide, and to phones held sideways. Screen only, so printing is unaffected.
- Bottom tabs: Calendar, Photos, Settings, Export. A ⋯ menu holds open/save, language and theme.
- Pages fit the screen width; native pinch zooms the view.
- Tapping a frame opens a sheet: zoom, reset, swap, clear, delete, and a strip of photos to place.
- Touch: a selected frame pans and pinch-zooms; any other frame lets the page scroll.
- Touch targets are at least 44 px high, inputs use 16 px text (iOS zooms in on smaller ones), safe areas are respected.
- iOS limits a canvas to 16.7 megapixels: on touch devices the PDF resolution is capped, and the app says so.

## Plan

1. `render.ts`: selection without re-rendering, pan/pinch gesture, tap-to-swap.
2. `index.html`, `mobile.ts`, `mobile.css`: tabs, menu, frame sheet.
3. `main.ts`, `pdf.ts`, `tips.ts`, `i18n.ts`: fit to width, resolution cap, no hover tips on touch, wording.
4. Check in a browser: phone portrait and landscape, tablet, desktop unchanged, print.
