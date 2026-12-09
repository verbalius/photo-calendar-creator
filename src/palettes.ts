/* 16 colour palettes. Each one keeps the meaning of the colours (holiday = red family,
 * feast = pink family, fasting = purple family, weekend = neutral) but tunes them to match. */

export interface Palette { id: string; name: string; holiday: string; feast: string; fast: string; weekend: string }

export const PALETTES: Palette[] = [
  { id: "classic", name: "Classic", holiday: "#d32f2f", feast: "#e91e8c", fast: "#7b3fa0", weekend: "#8a8a8a" },
  { id: "stone", name: "Stone", holiday: "#b5544a", feast: "#c77d93", fast: "#7f6a93", weekend: "#a39b8f" },
  { id: "moss", name: "Moss", holiday: "#c44536", feast: "#cf6f95", fast: "#6f5a87", weekend: "#7d8b6f" },
  { id: "clay", name: "Clay", holiday: "#b85042", feast: "#c76d8a", fast: "#7a5c8a", weekend: "#a8998a" },
  { id: "terracotta", name: "Terracotta", holiday: "#c2452d", feast: "#d9668a", fast: "#7d5a9e", weekend: "#9c8f80" },
  { id: "dusk", name: "Dusk", holiday: "#c8553d", feast: "#c06c84", fast: "#6c5b7b", weekend: "#8e8a99" },
  { id: "sakura", name: "Sakura", holiday: "#d9534f", feast: "#e48fa8", fast: "#a58bcf", weekend: "#b8aeb0" },
  { id: "rose", name: "Rose", holiday: "#d64550", feast: "#ef7fae", fast: "#9a74c0", weekend: "#b3a9a5" },
  { id: "coral", name: "Coral", holiday: "#e8553e", feast: "#f27e9e", fast: "#8e6bbf", weekend: "#9da3a6" },
  { id: "berry", name: "Berry", holiday: "#b5233b", feast: "#d63e7e", fast: "#6a3d8f", weekend: "#8c8590" },
  { id: "crimson", name: "Crimson", holiday: "#a4161a", feast: "#c9184a", fast: "#5a189a", weekend: "#6c757d" },
  { id: "plum", name: "Plum", holiday: "#c0392b", feast: "#a64d79", fast: "#4b2c63", weekend: "#7d7480" },
  { id: "ocean", name: "Ocean", holiday: "#d1495b", feast: "#e07a9b", fast: "#5c4d9e", weekend: "#6b8ca3" },
  { id: "ink", name: "Ink", holiday: "#c0392b", feast: "#b83280", fast: "#553c9a", weekend: "#4a4a4a" },
  { id: "vivid", name: "Vivid", holiday: "#ff3b30", feast: "#ff2d92", fast: "#af52de", weekend: "#8e8e93" },
  { id: "muted", name: "Muted", holiday: "#b5545c", feast: "#c98ca7", fast: "#8a7aa8", weekend: "#a6a09b" },
];

export const paletteById = (id: string) => PALETTES.find(p => p.id === id) || PALETTES[0];
