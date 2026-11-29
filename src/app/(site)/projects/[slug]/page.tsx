import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { RichContent } from "@/components/site/rich-content";
import { ViewTracker } from "@/components/site/view-tracker";
import { getProjectBySlug } from "@/lib/queries/public";

/*
  `params` is request data, so we don't await it at the top of the page.
  The page itself is a static shell; the part that needs the slug streams in
  behind <Suspense>. Visitors see the header, footer and skeleton instantly.
*/
export default function ProjectPage(props: PageProps<"/projects/[slug]">) {
  return (
    <Suspense fallback={<p className="text-muted">Loading…</p>}>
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
    openGraph: {
      title: project.title,
      description: project.summary,
      images: project.coverImage ? [project.coverImage] : undefined,
    },
  };
}

async function ProjectContent({ params }: Pick<PageProps<"/projects/[slug]">, "params">) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  return (
    <article className="space-y-8">
      <ViewTracker kind="project" slug={project.slug} />
      <Link href="/projects" className="inline-flex items-center gap-1 text-sm text-muted hover:text-foreground">
        <ArrowLeft size={14} /> All projects
      </Link>

      <header className="space-y-4">
        <h1 className="text-3xl font-semibold sm:text-4xl">{project.title}</h1>
        <p className="max-w-2xl text-lg text-muted">{project.summary}</p>
        <ul className="flex flex-wrap gap-2">
          {project.techStack.map((t) => (
            <li key={t}>
              <Badge>{t}</Badge>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-3">
          {project.liveUrl ? (
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={buttonVariants()}>
              Live site <ExternalLink size={14} />
            </a>
          ) : null}
          {project.repoUrl ? (
            <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline" })}>
              Source code <ExternalLink size={14} />
            </a>
          ) : null}
        </div>
      </header>

      {project.coverImage ? (
        <div className="relative aspect-[16/9] overflow-hidden rounded-lg border border-border">
          <Image src={project.coverImage} alt={`${project.title} cover`} fill sizes="(min-width: 1024px) 1024px, 100vw" className="object-cover" priority />
        </div>
      ) : null}

      <RichContent html={project.content} />

      {project.gallery.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2">
          {project.gallery.map((src) => (
            <li key={src} className="relative aspect-[16/10] overflow-hidden rounded-lg border border-border">
              <Image src={src} alt="" fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover" />
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
