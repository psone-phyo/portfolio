import Link from "next/link";
import type { PostWithTags } from "@/lib/queries/public";
import { formatDate } from "@/lib/utils";

/** One blog post as a full-width row; same behaviour as ProjectRow. */
export function PostRow({ post }: { post: PostWithTags }) {
  return (
    <article className="neon-panel neon-row timetable">
      <p className="text-muted lg:pt-1.5">
        {post.publishedAt ? formatDate(post.publishedAt) : "Draft"}
        <span className="lg:block"> {post.readingMinutes} min read</span>
      </p>
      <div>
        <h3 className="text-[clamp(1.25rem,2.4vw,1.75rem)] font-bold leading-tight [font-stretch:112%]">
          <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {post.title}
          </Link>
        </h3>
        {post.excerpt ? <p className="mt-2 max-w-2xl text-lg leading-relaxed text-muted">{post.excerpt}</p> : null}
        {post.tags.length > 0 ? <p className="mt-2 text-muted">{post.tags.map((t) => t.name).join(", ")}</p> : null}
      </div>
    </article>
  );
}
