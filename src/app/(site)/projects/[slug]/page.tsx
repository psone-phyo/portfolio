import { Suspense, ViewTransition } from "react";
import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BackLink } from "@/components/site/back-link";
import { HireBand } from "@/components/site/hire-band";
import { Key } from "@/components/site/key";
import { PageIndex } from "@/components/site/page-index";
import { ProjectRow } from "@/components/site/project-row";
import { RichContent } from "@/components/site/rich-content";
import { ViewTracker } from "@/components/site/view-tracker";
import { withHeadingIds } from "@/lib/headings";
import { getProjectBySlug, getPublishedProjects } from "@/lib/queries/public";

/*
  The published projects are rendered at build time, so they open complete.
  A project published after that works too: `params` is only read inside
  <Suspense>, so its first visit gets the empty shell at once, the content
  streams in, and the finished page is kept for the next visitor.
  The list may not be empty (build error), hence the stand-in: a 404 page.
*/
export async function generateStaticParams() {
  const projects = await getPublishedProjects();
  return projects.length > 0 ? projects.map(({ slug }) => ({ slug })) : [{ slug: "none" }];
}

export default function ProjectPage(props: PageProps<"/projects/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-svh" />}>
      <ProjectContent params={props.params} />
    </Suspense>
  );
}

export async function generateMetadata(
  props: PageProps<"/projects/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Project not found" };
  return {
    title: project.title,
    description: project.summary,
    // Without a cover the site's own share image is used (app/opengraph-image.png).
    ...(project.coverImage && { openGraph: { images: [project.coverImage] } }),
  };
}

async function ProjectContent({ params }: Pick<PageProps<"/projects/[slug]">, "params">) {
  const { slug } = await params;
  const [project, all] = await Promise.all([getProjectBySlug(slug), getPublishedProjects()]);
  if (!project) notFound();

  const { html, headings } = withHeadingIds(project.content);
  // The one after this in my own order, starting again after the last.
  const next = all[(all.findIndex((p) => p.id === project.id) + 1) % all.length];

  return (
    <>
      <article className="wrap">
        <ViewTracker kind="project" slug={project.slug} />
        <BackLink href="/projects">All projects</BackLink>

        <header>
          <ViewTransition name={`project-${project.slug}`} share="morph" default="none">
            <h1 className="sign w-fit text-[clamp(2.125rem,6.2vw,5rem)]">{project.title}</h1>
          </ViewTransition>
          <p className="mt-6 max-w-3xl text-pretty text-[clamp(1.125rem,1.9vw,1.5rem)] leading-normal">{project.summary}</p>
          {project.liveUrl || project.repoUrl ? (
            <div className="keys mt-8">
              {project.liveUrl ? <Key href={project.liveUrl} label="Open the live site" icon="external" look="solid" /> : null}
              {project.repoUrl ? (
                <Key href={project.repoUrl} label="Source code" icon="github" look={project.liveUrl ? "plain" : "solid"} />
              ) : null}
            </div>
          ) : null}
        </header>

        {project.coverImage ? (
          <div className="relative mt-12 aspect-[16/9] overflow-hidden rounded-md bg-raised">
            <Image src={project.coverImage} alt={`Screenshot of ${project.title}`} fill sizes="(min-width: 1280px) 1232px, 100vw" className="object-cover" priority />
          </div>
        ) : null}

        <div className="timetable mt-12 border-t border-border pt-8 sm:mt-16">
          <aside className="mb-6 space-y-8 self-start lg:sticky lg:top-24 lg:mb-0 lg:pr-12">
            {project.techStack.length > 0 ? (
              <section>
                <h2 className="font-semibold leading-[1.7]">Built with</h2>
                <p className="leading-[1.7] text-muted">{project.techStack.join(", ")}</p>
              </section>
            ) : null}
            {headings.length > 1 ? (
              <div className="hidden lg:block">
                <PageIndex headings={headings} />
              </div>
            ) : null}
          </aside>
          <div className="text-[1.0625rem]">
            <RichContent html={html} />
            {project.gallery.length > 0 && (
              <ul className="mt-10 grid gap-2 sm:grid-cols-2">
                {project.gallery.map((src) => (
                  <li key={src} className="relative aspect-[16/10] overflow-hidden rounded-md bg-raised">
                    <Image src={src} alt={`${project.title} screenshot`} fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover" />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </article>

      {next && next.id !== project.id ? (
        <section aria-labelledby="next" className="wrap mt-24 sm:mt-32">
          <h2 id="next" className="mb-3 text-lg text-muted">Next project</h2>
          <div className="border-y border-border">
            <ProjectRow project={next} />
          </div>
        </section>
      ) : null}
      <HireBand />
    </>
  );
}
