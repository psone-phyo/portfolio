/*
  Split-flap engine, like the letters on an old station departures board.

  Each cell (see components/site/flap-cell.tsx) has four half-height layers:

    0 top       fixed   upper half of the NEW letter
    1 bottom    fixed   lower half of the OLD letter
    2 leaf      moves   upper half of the OLD letter, folds down to the middle
    3 leaf      moves   lower half of the NEW letter, folds from the middle down

  One flip = leaf 2 folds away and uncovers the top, then leaf 3 lands on the
  bottom. Only `transform` and `filter` are animated, so the browser never has
  to redo layout while the board is flipping.

  This is plain DOM code on purpose. A board makes about 60 flips in a second,
  and re-rendering React for each of them would be wasted work.
*/

export type Tone = "name" | "message";

type Cell = {
  el: HTMLElement;
  layers: HTMLElement[];
  char: string;
  tone: Tone;
  goal: { char: string; tone: Tone };
  spins: number; // random letters still to pass through before the goal
  running: boolean;
};

const FLIP_MS = 92;

export const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export const DIGITS = "0123456789";

/** M and W need a narrower cut to fit on a flap. */
export const isWide = (char: string) => char === "M" || char === "W";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function createFlaps(root: HTMLElement, pool: string = LETTERS) {
  let alive = true;

  const cells: Cell[] = [...root.querySelectorAll<HTMLElement>("[data-flap-cell]")].map((el) => {
    const char = el.dataset.char || " ";
    const tone = (el.dataset.tone as Tone) || "name";
    return {
      el,
      layers: [...el.children] as HTMLElement[],
      char,
      tone,
      goal: { char, tone },
      spins: 0,
      running: false,
    };
  });

  function paint(layer: HTMLElement, char: string, tone: Tone) {
    layer.firstElementChild!.textContent = char;
    layer.dataset.tone = tone;
    layer.toggleAttribute("data-wide", isWide(char));
  }

  function settle(cell: Cell) {
    cell.char = cell.el.dataset.char = cell.goal.char;
    cell.tone = cell.goal.tone;
    cell.el.dataset.tone = cell.tone;
    cell.spins = 0;
    for (const layer of cell.layers) {
      for (const a of layer.getAnimations()) a.cancel();
      paint(layer, cell.char, cell.tone);
    }
  }

  async function flip(cell: Cell, char: string, tone: Tone) {
    const [top, bottom, foldAway, land] = cell.layers;
    paint(foldAway, cell.char, cell.tone);
    paint(land, char, tone);
    paint(top, char, tone);
    const half = FLIP_MS / 2;
    foldAway.animate(
      [
        { visibility: "visible", transform: "rotateX(0deg)", filter: "brightness(1)" },
        { visibility: "visible", transform: "rotateX(-90deg)", filter: "brightness(0.55)" },
      ],
      { duration: half, easing: "ease-in" },
    );
    await land
      .animate(
        [
          { visibility: "visible", transform: "rotateX(90deg)", filter: "brightness(1.2)" },
          { visibility: "visible", transform: "rotateX(0deg)", filter: "brightness(1)" },
        ],
        { duration: half, delay: half, easing: "ease-out" },
      )
      .finished.catch(() => {}); // cancelled by settle(): nothing left to do
    if (!alive) return;
    paint(bottom, char, tone);
    cell.char = cell.el.dataset.char = char;
    cell.tone = tone;
  }

  /** Flips one cell until it shows its goal. The goal may change half way. */
  async function run(cell: Cell, delay: number) {
    if (cell.running) return;
    cell.running = true;
    await wait(delay);
    while (alive && (cell.spins > 0 || cell.char !== cell.goal.char || cell.tone !== cell.goal.tone)) {
      const { char, tone } = cell.goal;
      const next = cell.spins > 0 ? pool[Math.floor(Math.random() * pool.length)] : char;
      cell.spins = Math.max(0, cell.spins - 1);
      await flip(cell, next, tone);
    }
    cell.running = false;
  }

  return {
    /** Flip to `text`, one character per cell. `spins` = random letters passed on the way. */
    show(text: string, { tone = "name", spins = 0, stagger = 0 }: { tone?: Tone; spins?: number; stagger?: number } = {}) {
      cells.forEach((cell, i) => {
        cell.goal = { char: text[i] ?? " ", tone };
        if (prefersReducedMotion()) {
          settle(cell);
          return;
        }
        const changes = cell.char !== cell.goal.char || cell.tone !== tone;
        // Later cells spin a little longer, so the word settles left to right.
        if (spins > 0 && (changes || cell.spins > 0)) cell.spins = spins + (i % 4);
        void run(cell, i * stagger);
      });
    },
    /** A quick shuffle that ends on the letters already showing. */
    refresh(spins: number, stagger: number) {
      if (prefersReducedMotion()) return;
      cells.forEach((cell, i) => {
        cell.spins = spins + (i % 4);
        void run(cell, i * stagger);
      });
    },
    /** Stop everything and leave the board showing `text`. */
    destroy(text?: string) {
      alive = false;
      cells.forEach((cell, i) => {
        if (text !== undefined) cell.goal = { char: text[i] ?? " ", tone: "name" };
        settle(cell);
      });
    },
  };
}

export type Flaps = ReturnType<typeof createFlaps>;
