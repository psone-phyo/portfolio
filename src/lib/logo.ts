import { pixelRuns } from "@/lib/pixels";

/*
  The logo, drawn as pixels on a 16x16 grid: a P with a "/_ /" slash gap cut
  into it, and a terminal cursor (_) under the bowl.

  This grid is the single source of truth. The header logo, the browser-tab
  icon (app/icon.tsx) and the iPhone icon (app/apple-icon.tsx) are all
  generated from it, so changing a pixel here changes the logo everywhere.

  '#' = P (blue), 'w' = cursor (white), '.' = empty
*/
const GRID = [
  "................",
  "...########.....",
  "...#########....",
  "...#####..##....",
  "...####..###....",
  "...###..####....",
  "...###....##....",
  "...#####..##....",
  "...####..###....",
  "...###..####....",
  "...#########....",
  "...########.....",
  "...###..........",
  "...###..........",
  "...###..wwww....",
  "................",
];

export const LOGO_COLORS = {
  background: "#0a0e17",
  p: "#60a5fa", // --accent-glow
  cursor: "#e5e7eb",
};

/** The area of the grid the drawing occupies (columns 3-11, rows 1-14). */
export const LOGO_BOUNDS = { x: 3, y: 1, width: 9, height: 14 };

export const LOGO_P = pixelRuns(GRID, "#");
export const LOGO_CURSOR = pixelRuns(GRID, "w");
