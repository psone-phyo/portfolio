"use client";

import { useEffect, useRef } from "react";
import { createFlaps, prefersReducedMotion } from "@/lib/flaps";
import { cn } from "@/lib/utils";
import { FlapCell } from "./flap-cell";

/** "Pyae Sone Phyo" -> ["PYAE", "SONE", "PHYO"], padded to a rows x cols grid. */
function toRows(text: string, rows: number, cols: number): string[] {
  const words = text.toUpperCase().split(/\s+/).filter(Boolean);
  return Array.from({ length: rows }, (_, i) => (words[i] ?? "").slice(0, cols).padEnd(cols));
}

let introPlayed = false; // once per visit, not every time someone returns to Home

/**
 * A split-flap board that shows `text`, one word per row.
 *
 * It also listens to its surroundings: put `data-flap="Read my code"` on any
 * link inside the nearest `[data-flap-scope]`, and the board shows that message
 * while the link is hovered or focused. The links themselves need no JavaScript,
 * so they can stay in Server Components.
 *
 * Purely visual: the page must also contain the text for screen readers.
 */
export function FlapBoard({
  text,
  aside,
  className,
  rowClassName,
}: {
  text: string;
  /** Shown once after the first load, and when the board itself is hovered or tapped. */
  aside?: string;
  className?: string;
  rowClassName?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const words = text.split(/\s+/).filter(Boolean);
  const rowCount = Math.max(3, words.length);
  const colCount = Math.max(4, ...words.map((w) => w.length));
  const rows = toRows(text, rowCount, colCount);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const grid = (s: string) => toRows(s, rowCount, colCount).join("");
    const rest = grid(text);
    const flaps = createFlaps(root);
    const scope = root.closest<HTMLElement>("[data-flap-scope]") ?? root;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const later = (fn: () => void, ms: number) => {
      const id = setTimeout(() => {
        timers.delete(id);
        fn();
      }, ms);
      timers.add(id);
    };
    const clear = () => {
      timers.forEach(clearTimeout);
      timers.clear();
    };

    let showing = "";
    const show = (message: string) => {
      if (message === showing) return;
      showing = message;
      if (message) flaps.show(grid(message), { tone: "message", spins: 1, stagger: 14 });
      else flaps.show(rest, { spins: 1, stagger: 14 });
    };

    if (!introPlayed && !prefersReducedMotion()) {
      later(() => {
        introPlayed = true;
        flaps.refresh(4, 38);
      }, 250);
      if (aside) {
        later(() => show(aside), 3400);
        later(() => show(""), 5900);
      }
    }

    const messageAt = (target: EventTarget | null) =>
      (target instanceof Element && target.closest<HTMLElement>("[data-flap]")?.dataset.flap) || "";

    // A short delay, so sweeping the mouse across the page doesn't rattle the board.
    const onPointerOver = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const message = messageAt(e.target);
      if (message === showing && timers.size === 0) return;
      clear();
      later(() => show(message), message ? 90 : 260);
    };
    const onPointerLeave = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return; // a finger "leaves" as soon as it is lifted
      clear();
      later(() => show(""), 260);
    };
    const onFocusIn = (e: FocusEvent) => {
      if (!(e.target instanceof Element) || !e.target.matches(":focus-visible")) return;
      clear();
      show(messageAt(e.target));
    };
    const onFocusOut = () => {
      clear();
      later(() => show(""), 60);
    };
    const onTap = (e: PointerEvent) => {
      if (e.pointerType === "mouse" || !aside) return;
      clear();
      show(aside);
      later(() => show(""), 2400);
    };

    scope.addEventListener("pointerover", onPointerOver);
    scope.addEventListener("pointerleave", onPointerLeave);
    scope.addEventListener("focusin", onFocusIn);
    scope.addEventListener("focusout", onFocusOut);
    root.addEventListener("pointerup", onTap);
    return () => {
      clear();
      flaps.destroy(rest);
      scope.removeEventListener("pointerover", onPointerOver);
      scope.removeEventListener("pointerleave", onPointerLeave);
      scope.removeEventListener("focusin", onFocusIn);
      scope.removeEventListener("focusout", onFocusOut);
      root.removeEventListener("pointerup", onTap);
    };
  }, [text, aside, rowCount, colCount]);

  return (
    <div ref={ref} aria-hidden="true" className={className} style={{ "--cols": colCount } as React.CSSProperties}>
      {rows.map((row, r) => (
        <div
          key={r}
          data-flap={aside}
          className={cn("flap-row", rowClassName)}
          style={{ gridRow: r + 1 }}
        >
          {[...row].map((char, c) => (
            <FlapCell key={c} char={char} />
          ))}
        </div>
      ))}
    </div>
  );
}
