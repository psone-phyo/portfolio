"use client";

import { useEffect, useRef } from "react";

/**
 * Lights up the borders of the `.neon-panel` elements inside it. With a mouse
 * the light follows the pointer: this writes its position to `--mx` and `--my`
 * of every panel and CSS draws the glow. On touch screens there is no pointer
 * to follow, so the panel in the middle of the screen is lit while scrolling.
 */
export function Neon(props: React.ComponentProps<"div">) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const panels = [...root.querySelectorAll<HTMLElement>(".neon-panel")];

    if (!window.matchMedia("(hover: hover)").matches) {
      const observer = new IntersectionObserver(
        (entries) => entries.forEach((e) => e.target.toggleAttribute("data-lit", e.isIntersecting)),
        { rootMargin: "-45% 0px -54% 0px" }, // a thin line across the middle
      );
      panels.forEach((p) => observer.observe(p));
      return () => observer.disconnect();
    }

    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const boxes = panels.map((p) => p.getBoundingClientRect()); // read everything first, then write
        panels.forEach((p, i) => {
          p.style.setProperty("--mx", `${e.clientX - boxes[i].left}px`);
          p.style.setProperty("--my", `${e.clientY - boxes[i].top}px`);
        });
      });
    };
    root.addEventListener("pointermove", onMove);
    return () => {
      cancelAnimationFrame(frame);
      root.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <div ref={ref} {...props} />;
}
