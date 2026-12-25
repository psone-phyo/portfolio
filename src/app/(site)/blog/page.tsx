import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { HireBand } from "@/components/site/hire-band";
import { KeyFaces, keyClass } from "@/components/site/key";
import { PageTitle } from "@/components/site/page-title";
import { PostRow } from "@/components/site/post-row";
import { Input } from "@/components/ui/form-controls";
import { getPublishedPosts, getTagsInUse, searchPosts } from "@/lib/queries/public";

export const metadata: Metadata = {
  title: "Blog",
  description: "Notes on software, tools and things I am learning.",
};

export default function BlogPage(props: PageProps<"/blog">) {
  return (
    <>
      <div className="wrap">
        <PageTitle>Blog</PageTitle>
        {/* searchParams are request data, so everything that depends on them is behind Suspense */}
        <Suspense fallback={<div className="min-h-80" />}>
          <PostList searchParams={props.searchParams} />
        </Suspense>
      </div>
      <HireBand />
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

  // Nothing written yet: a search box and filters over nothing would only waste a visitor's time.
  if (posts.length === 0 && !q && !tag) {
    return <p className="text-lg text-muted">I haven’t published anything here yet.</p>;
  }

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-6">
        {tags.length > 0 && (
          <ul className="-mx-1 flex flex-wrap gap-1" aria-label="Filter by tag">
            <li>
              <TagLink href="/blog" active={!tag && !q}>All</TagLink>
            </li>
            {tags.map((t) => (
              <li key={t.slug}>
                <TagLink href={`/blog?tag=${encodeURIComponent(t.slug)}`} active={tag === t.slug}>{t.name}</TagLink>
              </li>
            ))}
          </ul>
        )}
        {/* Plain GET form: no JavaScript needed, and the URL (?q=...) is shareable */}
        <form action="/blog" role="search" className="flex w-full max-w-md gap-2">
          <Input
            name="q" type="search" placeholder="Search posts" aria-label="Search posts" maxLength={100} defaultValue={q}
            className="h-[3.25rem] border-transparent bg-raised text-base hover:border-border"
          />
          <button type="submit" className={keyClass("plain")}>
            <KeyFaces label="Search" icon="search" />
          </button>
        </form>
      </div>

      {q ? (
        <p className="mb-6 text-lg text-muted">
          {posts.length} result{posts.length === 1 ? "" : "s"} for “{q}”
        </p>
      ) : null}

      {posts.length === 0 ? (
        <p className="text-lg text-muted">
          No posts match. <Link href="/blog" className="text-accent-glow underline underline-offset-4">Show all posts</Link>
        </p>
      ) : (
        <>
          <h2 className="sr-only">Posts</h2>
          <ul className="border-b border-border">
            {posts.map((p) => (
              <li key={p.id} className="border-t border-border">
                <PostRow post={p} />
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

function TagLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      className="flex h-11 items-center rounded-md px-3.5 text-muted transition-colors hover:text-foreground aria-[current]:bg-accent aria-[current]:font-semibold aria-[current]:text-background"
    >
      {children}
    </Link>
  );
}
