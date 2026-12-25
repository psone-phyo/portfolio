"use client";

import { useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { withoutVersion } from "@/lib/skills";
import { ProjectRow, type ProjectSummary } from "./project-row";
import { useSlider } from "./use-slider";

/**
 * The project list with technology tabs. Rows that stay glide to their new
 * place, so it is clear which ones the filter kept.
 */
export function ProjectList({
  projects,
  filters,
}: {
  projects: ProjectSummary[];
  filters: { name: string; count: number }[];
}) {
  const [tech, setTech] = useState<string | null>(null);
  const tabs = useSlider<HTMLDivElement>(tech);
  const shown = tech ? projects.filter((p) => p.techStack.some((t) => withoutVersion(t) === tech)) : projects;
  const options = [{ name: null, label: "All", count: projects.length }, ...filters.map((f) => ({ ...f, label: f.name }))];

  return (
    <>
      {filters.length > 1 && (
        <div ref={tabs} role="group" aria-label="Filter by technology" className="slider isolate -mx-1 mb-8 flex flex-wrap gap-1">
          <span aria-hidden="true" className="slider-mark slider-block" />
          {options.map((o) => (
            <button
              key={o.label}
              type="button"
              aria-pressed={tech === o.name}
              onClick={() => setTech(o.name)}
              className="filter-tab"
            >
              {o.label} <span className="tabular-nums">{o.count}</span>
            </button>
          ))}
        </div>
      )}
      <p role="status" className="sr-only">
        {tech ? `${shown.length} projects with ${tech}` : ""}
      </p>
      <MotionConfig reducedMotion="user" transition={{ duration: 0.28, ease: [0.3, 0.9, 0.3, 1] }}>
        <ul className="border-b border-border">
          <AnimatePresence initial={false} mode="popLayout">
            {shown.map((p) => (
              <motion.li
                key={p.id}
                layout="position"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.12 } }}
                className="border-t border-border"
              >
                <ProjectRow project={p} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </MotionConfig>
    </>
  );
}
