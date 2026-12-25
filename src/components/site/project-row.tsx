import { ViewTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/db/schema";
import { PixelIcon } from "./pixel-icon";

export type ProjectSummary = Pick<Project, "id" | "slug" | "title" | "summary" | "techStack" | "coverImage" | "repoUrl">;

/**
 * One project as a full-width row. The title's link covers the whole row (its
 * ::after is stretched over it), so everything is clickable while the HTML
 * still has one simple link; the GitHub icon sits above that layer.
 *
 * <ViewTransition> gives the title the same name here and on the project page,
 * so the browser moves it from one to the other when you open the project.
 */
export function ProjectRow({ project: p }: { project: ProjectSummary }) {
  return (
    <article className="wipe-row timetable py-7 sm:py-9">
      <div className="lg:pr-10">
        <ViewTransition name={`project-${p.slug}`} share="morph" default="none">
          <h3 className="sign w-fit text-[clamp(1.375rem,2.2vw,1.75rem)] leading-[1.1]">
            <Link href={`/projects/${p.slug}`} prefetch className="after:absolute after:inset-0 focus-visible:outline-none">
              {p.title}
            </Link>
          </h3>
        </ViewTransition>
        {p.coverImage ? (
          <div className="relative mt-5 aspect-[16/9] max-w-md overflow-hidden rounded-md">
            <Image src={p.coverImage} alt="" fill sizes="(min-width: 640px) 28rem, 100vw" className="object-cover" />
          </div>
        ) : null}
      </div>
      <div className="flex gap-6">
        <div className="max-w-xl flex-1 lg:pt-1">
          <p className="text-lg leading-relaxed">{p.summary}</p>
          {p.techStack.length > 0 ? <p className="mt-3 text-muted">{p.techStack.join(", ")}</p> : null}
        </div>
        {p.repoUrl ? (
          <a
            href={p.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${p.title}: source code on GitHub`}
            title="Source code"
            className="contact-link relative z-10 -mr-3 -mt-2 ml-auto flex size-12 shrink-0 items-center justify-center text-muted hover:text-foreground"
          >
            <PixelIcon name="github" />
          </a>
        ) : null}
      </div>
    </article>
  );
}
