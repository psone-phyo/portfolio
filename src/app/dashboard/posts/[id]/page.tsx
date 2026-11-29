import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { postTags, posts, tags } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { PageHeader } from "@/components/dash/form-bits-server";
import { PostForm } from "../form";

export const metadata: Metadata = { title: "Edit post" };

export default async function EditPostPage(props: PageProps<"/dashboard/posts/[id]">) {
  await requireAdmin();
  const { id } = await props.params;

  let post = null;
  let tagNames: string[] = [];
  if (id !== "new") {
    const numeric = Number(id);
    if (!Number.isInteger(numeric)) notFound();
    [post] = await db.select().from(posts).where(eq(posts.id, numeric));
    if (!post) notFound();
    const rows = await db
      .select({ name: tags.name })
      .from(postTags)
      .innerJoin(tags, eq(tags.id, postTags.tagId))
      .where(eq(postTags.postId, numeric));
    tagNames = rows.map((r) => r.name);
  }

  return (
    <>
      <PageHeader title={post ? "Edit post" : "New post"} />
      <PostForm post={post ?? null} tagNames={tagNames} />
    </>
  );
}
