import Image from "next/image";
import Link from "next/link";
import { Badge, Card } from "@/components/ui/card";
import type { PostWithTags } from "@/lib/queries/public";
import type { Project } from "@/db/schema";
import { formatDate } from "@/lib/utils";

export function CoverImage({ src, alt }: { src: string | null; alt: string }) {
  return (
    <div className="relative aspect-[16/9] overflow-hidden rounded-md bg-background">
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(min-width: 768px) 33vw, 100vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
      ) : (
        <div className="flex h-full items-center justify-center font-mono text-sm text-muted">
          {"</>"}
        </div>
      )}
    </div>
  );
}

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link href={`/projects/${project.slug}`} className="group block h-full">
      <Card className="flex h-full flex-col gap-3 transition-colors group-hover:border-accent/60">
        <CoverImage src={project.coverImage} alt="" />
        <h3 className="text-lg font-semibold group-hover:text-accent-glow">{project.title}</h3>
        <p className="text-sm text-muted">{project.summary}</p>
        <ul className="mt-auto flex flex-wrap gap-1.5 pt-1">
          {project.techStack.slice(0, 5).map((t) => (
            <li key={t}>
              <Badge>{t}</Badge>
            </li>
          ))}
        </ul>
      </Card>
    </Link>
  );
}

export function PostCard({ post }: { post: PostWithTags }) {
  return (
    <Link href={`/blog/${post.slug}`} className="group block">
      <Card className="transition-colors group-hover:border-accent/60">
        <p className="font-mono text-xs text-muted">
          {post.publishedAt ? formatDate(post.publishedAt) : "Draft"} · {post.readingMinutes} min read
        </p>
        <h3 className="mt-1 text-lg font-semibold group-hover:text-accent-glow">{post.title}</h3>
        <p className="mt-1 text-sm text-muted">{post.excerpt}</p>
        {post.tags.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {post.tags.map((t) => (
              <li key={t.slug}>
                <Badge>{t.name}</Badge>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </Link>
  );
}
