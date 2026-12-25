"use client";

import { useEffect, useState } from "react";
import type { Heading } from "@/lib/headings";
import { useSlider } from "./use-slider";

/** Links to the sections of a long page. The marker follows along while reading. */
export function PageIndex({ headings }: { headings: Heading[] }) {
  const [current, setCurrent] = useState(headings[0]?.id ?? null);
  const list = useSlider<HTMLUListElement>(current);

  useEffect(() => {
    const targets = headings.map((h) => document.getElementById(h.id)).filter((el) => el !== null);
    // The current section is the last one whose heading has passed the top third of the screen.
    const update = () => {
      const passed = targets.filter((el) => el.getBoundingClientRect().top < window.innerHeight / 3);
      setCurrent((passed.at(-1) ?? targets[0])?.id ?? null);
    };
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [headings]);

  return (
    <nav aria-label="On this page">
      <ul ref={list} className="slider border-l border-border">
        <li aria-hidden="true" className="slider-mark slider-rail" />
        {headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              aria-current={current === h.id ? "location" : undefined}
              className="block py-1.5 pl-5 text-muted transition-colors hover:text-foreground aria-[current=location]:text-foreground"
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
