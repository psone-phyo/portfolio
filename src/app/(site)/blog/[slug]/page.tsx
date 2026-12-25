import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BackLink } from "@/components/site/back-link";
import { HireBand } from "@/components/site/hire-band";
import { PostRow } from "@/components/site/post-row";
import { RichContent } from "@/components/site/rich-content";
import { ViewTracker } from "@/components/site/view-tracker";
import { getPostBySlug, getPublishedPosts, getRelatedPosts } from "@/lib/queries/public";
import { siteUrl } from "@/lib/env";
import { formatDate } from "@/lib/utils";

/** Rendered at build time; see projects/[slug] for how newer posts and the stand-in work. */
export async function generateStaticParams() {
  const posts = await getPublishedPosts();
  return posts.length > 0 ? posts.map(({ slug }) => ({ slug })) : [{ slug: "none" }];
}

export default function PostPage(props: PageProps<"/blog/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-svh" />}>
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
      images: [post.coverImage ?? "/opengraph-image.png"],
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
    <>
      <article className="wrap">
        <ViewTracker kind="post" slug={post.slug} />
        <script
          type="application/ld+json"
          // Escape "<" so post text can never close the script tag early.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
        <BackLink href="/blog">All posts</BackLink>

        <header>
          <h1 className="sign text-[clamp(2.125rem,5.4vw,4.25rem)]">{post.title}</h1>
          <p className="mt-6 text-lg text-muted">
            {post.publishedAt ? formatDate(post.publishedAt) : null}, {post.readingMinutes} min read
          </p>
          {post.tags.length > 0 && (
            <ul className="mt-1 flex flex-wrap gap-x-4">
              {post.tags.map((t) => (
                <li key={t.slug}>
                  <Link href={`/blog?tag=${encodeURIComponent(t.slug)}`} className="text-accent-glow underline-offset-4 hover:underline">
                    {t.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </header>

        {post.coverImage ? (
          <div className="relative mt-12 aspect-[16/9] overflow-hidden rounded-md bg-raised">
            <Image src={post.coverImage} alt="" fill sizes="(min-width: 1280px) 1232px, 100vw" className="object-cover" priority />
          </div>
        ) : null}

        <div className="mt-12 max-w-[44rem] text-lg">
          <RichContent html={post.content} />
        </div>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="related" className="wrap mt-24 sm:mt-32">
          <h2 id="related" className="mb-3 text-lg text-muted">
            Related posts
          </h2>
          <ul className="border-b border-border">
            {related.map((p) => (
              <li key={p.id} className="border-t border-border">
                <PostRow post={p} />
              </li>
            ))}
          </ul>
        </section>
      )}
      <HireBand />
    </>
  );
}
