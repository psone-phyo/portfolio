"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { postTags, posts, tags } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { fromZod, orNull, splitList, str, type ActionState } from "@/lib/action-state";
import { sanitizeRichText } from "@/lib/html";
import { isUniqueViolation } from "@/lib/db-errors";
import { readingMinutes, slugify } from "@/lib/utils";

const schema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  slug: z.string().min(1, "Slug is required").max(80),
  excerpt: z.string().max(400),
  content: z.string().max(500_000),
  coverImage: z.union([z.url({ protocol: /^https?$/ }), z.literal("")]),
  tags: z.array(z.string().min(1).max(30)).max(10),
  publishedAt: z.union([z.iso.datetime({ local: true }), z.literal("")]),
});

export async function savePost(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();

  const title = str(formData, "title");
  const parsed = schema.safeParse({
    title,
    slug: slugify(str(formData, "slug") || title),
    excerpt: str(formData, "excerpt"),
    content: sanitizeRichText(String(formData.get("content") ?? "")),
    coverImage: str(formData, "coverImage"),
    tags: splitList(str(formData, "tags")),
    publishedAt: str(formData, "publishedAt"),
  });
  if (!parsed.success) return fromZod(parsed.error);
  const d = parsed.data;

  const published = formData.get("published") === "on";
  const id = Number(str(formData, "id"));
  const isEdit = Number.isInteger(id) && id > 0;

  // Keep the original publish date when re-saving; default to "now" the first time.
  let publishedAt: Date | null = null;
  if (published) {
    if (d.publishedAt) publishedAt = new Date(`${d.publishedAt}Z`); // field is entered in UTC
    else if (isEdit) {
      const [existing] = await db.select({ at: posts.publishedAt }).from(posts).where(eq(posts.id, id));
      publishedAt = existing?.at ?? new Date();
    } else publishedAt = new Date();
  }

  const values = {
    title: d.title,
    slug: d.slug,
    excerpt: d.excerpt,
    content: d.content,
    coverImage: orNull(d.coverImage),
    readingMinutes: readingMinutes(d.content),
    published,
    publishedAt,
    updatedAt: new Date(),
  };

  try {
    // One transaction: either the post AND its tags are saved, or nothing is.
    await db.transaction(async (tx) => {
      let postId = id;
      if (isEdit) {
        await tx.update(posts).set(values).where(eq(posts.id, id));
      } else {
        const [row] = await tx.insert(posts).values(values).returning({ id: posts.id });
        postId = row.id;
      }

      await tx.delete(postTags).where(eq(postTags.postId, postId));
      if (d.tags.length > 0) {
        const wanted = d.tags.map((name) => ({ name, slug: slugify(name) })).filter((t) => t.slug);
        await tx.insert(tags).values(wanted).onConflictDoNothing({ target: tags.slug });
        const rows = await tx
          .select({ id: tags.id })
          .from(tags)
          .where(inArray(tags.slug, wanted.map((t) => t.slug)));
        if (rows.length > 0) {
          await tx.insert(postTags).values(rows.map((r) => ({ postId, tagId: r.id }))).onConflictDoNothing();
        }
      }
    });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { error: "Please fix the highlighted fields.", fieldErrors: { slug: ["That slug is already used"] } };
    }
    throw error;
  }

  updateTag("posts");
  redirect("/dashboard/posts");
}

export async function togglePost(formData: FormData) {
  await requireAdmin();
  const id = Number(str(formData, "id"));
  if (!Number.isInteger(id)) return;
  const [row] = await db.select().from(posts).where(eq(posts.id, id));
  if (!row) return;
  const published = !row.published;
  await db
    .update(posts)
    .set({ published, publishedAt: published ? (row.publishedAt ?? new Date()) : row.publishedAt, updatedAt: new Date() })
    .where(eq(posts.id, id));
  updateTag("posts");
}

export async function deletePost(formData: FormData) {
  await requireAdmin();
  const id = Number(str(formData, "id"));
  if (!Number.isInteger(id)) return;
  await db.delete(posts).where(eq(posts.id, id)); // post_tags rows cascade
  updateTag("posts");
}
