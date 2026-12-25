"use client";

import { useEffect } from "react";

/**
 * One light for the whole site. With a mouse it follows the pointer: this
 * writes the pointer's position to `--mx` and `--my` of every `.neon-panel`,
 * and CSS lights the borders nearby. Touch screens have no pointer to follow,
 * so there the panel in the middle of the screen is lit while scrolling.
 *
 * Panels are looked up on every frame, not once: pages and filters change them.
 */
export function NeonLight() {
  useEffect(() => {
    const canHover = window.matchMedia("(hover: hover)").matches;
    let pointer: { x: number; y: number } | null = null;
    let frame = 0;

    const draw = () => {
      frame = 0;
      const panels = [...document.querySelectorAll<HTMLElement>(".neon-panel")];
      const boxes = panels.map((p) => p.getBoundingClientRect()); // read everything first, then write
      const middle = window.innerHeight / 2;
      panels.forEach((p, i) => {
        const box = boxes[i];
        if (!canHover) {
          p.toggleAttribute("data-lit", box.top <= middle && box.bottom > middle);
        } else if (pointer) {
          p.style.setProperty("--mx", `${pointer.x - box.left}px`);
          p.style.setProperty("--my", `${pointer.y - box.top}px`);
        } else {
          p.style.removeProperty("--mx");
          p.style.removeProperty("--my");
        }
      });
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(draw);
    };
    const onMove = (e: PointerEvent) => {
      pointer = { x: e.clientX, y: e.clientY };
      schedule();
    };
    const onLeave = () => {
      pointer = null;
      schedule();
    };

    window.addEventListener("scroll", schedule, { passive: true });
    if (canHover) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return null;
}
