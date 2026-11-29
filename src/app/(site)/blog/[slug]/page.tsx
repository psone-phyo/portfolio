import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/card";
import { PostCard } from "@/components/site/cards";
import { RichContent } from "@/components/site/rich-content";
import { ViewTracker } from "@/components/site/view-tracker";
import { getPostBySlug, getRelatedPosts } from "@/lib/queries/public";
import { siteUrl } from "@/lib/env";
import { formatDate } from "@/lib/utils";

export default function PostPage(props: PageProps<"/blog/[slug]">) {
  return (
    <Suspense fallback={<p className="text-muted">Loading…</p>}>
      <PostContent params={props.params} />
    </Suspense>
  );
}

export async function generateMetadata(props: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Post not found" };
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      publishedTime: post.publishedAt?.toISOString(),
      images: post.coverImage ? [post.coverImage] : undefined,
    },
  };
}

async function PostContent({ params }: Pick<PageProps<"/blog/[slug]">, "params">) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();
  const related = await getRelatedPosts(post.id, 3);

  // Structured data helps search engines understand the page.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt?.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    image: post.coverImage ?? undefined,
    mainEntityOfPage: `${siteUrl()}/blog/${post.slug}`,
  };

  return (
    <article className="mx-auto max-w-3xl space-y-8">
      <ViewTracker kind="post" slug={post.slug} />
      <script
        type="application/ld+json"
        // Escape "<" so post text can never close the script tag early.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Link href="/blog" className="inline-flex items-center gap-1 text-sm text-muted hover:text-foreground">
        <ArrowLeft size={14} /> All posts
      </Link>

      <header className="space-y-3">
        <p className="font-mono text-xs text-muted">
          {post.publishedAt ? formatDate(post.publishedAt) : null} · {post.readingMinutes} min read
        </p>
        <h1 className="text-3xl font-semibold sm:text-4xl">{post.title}</h1>
        {post.tags.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {post.tags.map((t) => (
              <li key={t.slug}>
                <Link href={`/blog?tag=${encodeURIComponent(t.slug)}`}>
                  <Badge>{t.name}</Badge>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </header>

      {post.coverImage ? (
        <div className="relative aspect-[16/9] overflow-hidden rounded-lg border border-border">
          <Image src={post.coverImage} alt="" fill sizes="(min-width: 768px) 768px, 100vw" className="object-cover" priority />
        </div>
      ) : null}

      <RichContent html={post.content} />

      {related.length > 0 && (
        <section aria-labelledby="related" className="border-t border-border pt-8">
          <h2 id="related" className="mb-4 text-xl font-semibold">
            Related posts
          </h2>
          <ul className="grid gap-4">
            {related.map((p) => (
              <li key={p.id}>
                <PostCard post={p} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
