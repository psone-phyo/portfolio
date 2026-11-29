import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Search } from "lucide-react";
import { PostCard } from "@/components/site/cards";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form-controls";
import { getPublishedPosts, getTagsInUse, searchPosts } from "@/lib/queries/public";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Blog",
  description: "Notes on software, tools and things I am learning.",
};

export default function BlogPage(props: PageProps<"/blog">) {
  return (
    <>
      <h1 className="text-3xl font-semibold">Blog</h1>

      {/* Plain GET form: no JavaScript needed, and the URL (?q=...) is shareable */}
      <form action="/blog" role="search" className="mt-6 flex max-w-md gap-2">
        <Input name="q" type="search" placeholder="Search posts…" aria-label="Search posts" maxLength={100} />
        <Button type="submit" variant="outline" aria-label="Search">
          <Search size={16} />
        </Button>
      </form>

      {/* searchParams are request data, so everything that depends on them is behind Suspense */}
      <Suspense fallback={<p className="mt-8 text-muted">Loading posts…</p>}>
        <PostList searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}

async function PostList({ searchParams }: Pick<PageProps<"/blog">, "searchParams">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const tag = typeof sp.tag === "string" ? sp.tag : undefined;

  const [tags, posts] = await Promise.all([
    getTagsInUse(),
    q ? searchPosts(q) : getPublishedPosts(tag),
  ]);

  return (
    <>
      {tags.length > 0 && (
        <ul className="mt-6 flex flex-wrap gap-2" aria-label="Filter by tag">
          <li>
            <TagLink href="/blog" active={!tag && !q}>
              All
            </TagLink>
          </li>
          {tags.map((t) => (
            <li key={t.slug}>
              <TagLink href={`/blog?tag=${encodeURIComponent(t.slug)}`} active={tag === t.slug}>
                {t.name}
              </TagLink>
            </li>
          ))}
        </ul>
      )}

      {q ? (
        <p className="mt-6 text-sm text-muted">
          {posts.length} result{posts.length === 1 ? "" : "s"} for “{q}”
        </p>
      ) : null}

      {posts.length === 0 ? (
        <p className="mt-10 text-muted">No posts found.</p>
      ) : (
        <ul className="mt-6 grid gap-4">
          {posts.map((p) => (
            <li key={p.id}>
              <PostCard post={p} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function TagLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      className={cn(
        "rounded-full border border-border px-3 py-1 font-mono text-xs text-muted transition-colors hover:border-accent hover:text-foreground",
        active && "border-accent bg-accent/10 text-accent-glow",
      )}
    >
      {children}
    </Link>
  );
}
