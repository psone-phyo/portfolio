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

export type Run = { x: number; y: number; width: number };

/**
 * Horizontal runs of same-colour pixels, so each row becomes one or two
 * <rect>s instead of one per pixel (smaller SVG, no hairline seams).
 */
function runs(char: "#" | "w"): Run[] {
  const out: Run[] = [];
  GRID.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      if (row[x] !== char) {
        x++;
        continue;
      }
      const start = x;
      while (row[x] === char) x++;
      out.push({ x: start, y, width: x - start });
    }
  });
  return out;
}

export const LOGO_P = runs("#");
export const LOGO_CURSOR = runs("w");
