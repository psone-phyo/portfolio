import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { and, asc, desc, eq, ilike, inArray, or, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  experiences,
  postTags,
  posts,
  profile,
  projects,
  skills,
  tags,
} from "@/db/schema";

/*
  Read-side queries for the PUBLIC site.

  Each one is cached ('use cache') for as long as possible (cacheLife 'max')
  and tagged. The dashboard's Server Actions call updateTag(<same tag>) after
  every write, which expires exactly these entries. Visitors therefore get
  static-site speed, and edits show up immediately.

  Search is deliberately NOT cached: user-typed text would create an unbounded
  number of cache entries.
*/

export async function getProfile() {
  "use cache";
  cacheLife("max");
  cacheTag("profile");
  const [row] = await db.select().from(profile).where(eq(profile.id, 1));
  return row ?? null;
}

export async function getSkills() {
  "use cache";
  cacheLife("max");
  cacheTag("skills");
  return db.select().from(skills).orderBy(asc(skills.category), asc(skills.sortOrder), asc(skills.id));
}

export async function getExperiences() {
  "use cache";
  cacheLife("max");
  cacheTag("experiences");
  return db
    .select()
    .from(experiences)
    .orderBy(desc(experiences.isCurrent), desc(experiences.startDate));
}

// --------------------------------------------------------------- projects
export async function getPublishedProjects() {
  "use cache";
  cacheLife("max");
  cacheTag("projects");
  return db
    .select()
    .from(projects)
    .where(eq(projects.published, true))
    .orderBy(asc(projects.sortOrder), desc(projects.createdAt));
}

export async function getFeaturedProjects() {
  "use cache";
  cacheLife("max");
  cacheTag("projects");
  return db
    .select()
    .from(projects)
    .where(and(eq(projects.published, true), eq(projects.featured, true)))
    .orderBy(asc(projects.sortOrder), desc(projects.createdAt))
    .limit(6);
}

export async function getProjectBySlug(slug: string) {
  "use cache";
  cacheLife("max");
  cacheTag("projects");
  const [row] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.slug, slug), eq(projects.published, true)));
  return row ?? null;
}

// ------------------------------------------------------------------ posts
type PostRow = typeof posts.$inferSelect;
export type PostWithTags = PostRow & { tags: { name: string; slug: string }[] };

async function attachTags(rows: PostRow[]): Promise<PostWithTags[]> {
  if (rows.length === 0) return [];
  const links = await db
    .select({ postId: postTags.postId, name: tags.name, slug: tags.slug })
    .from(postTags)
    .innerJoin(tags, eq(tags.id, postTags.tagId))
    .where(inArray(postTags.postId, rows.map((r) => r.id)))
    .orderBy(asc(tags.name));
  return rows.map((r) => ({
    ...r,
    tags: links.filter((l) => l.postId === r.id).map(({ name, slug }) => ({ name, slug })),
  }));
}

const livePost = and(eq(posts.published, true), sql`${posts.publishedAt} <= now()`);

/** All published posts, optionally filtered by tag slug. Cached per tag. */
export async function getPublishedPosts(tagSlug?: string) {
  "use cache";
  cacheLife("max");
  cacheTag("posts");

  if (tagSlug) {
    const rows = await db
      .select({ post: posts })
      .from(posts)
      .innerJoin(postTags, eq(postTags.postId, posts.id))
      .innerJoin(tags, eq(tags.id, postTags.tagId))
      .where(and(livePost, eq(tags.slug, tagSlug)))
      .orderBy(desc(posts.publishedAt));
    return attachTags(rows.map((r) => r.post));
  }

  const rows = await db.select().from(posts).where(livePost).orderBy(desc(posts.publishedAt));
  return attachTags(rows);
}

export async function getLatestPosts(limit = 3) {
  "use cache";
  cacheLife("max");
  cacheTag("posts");
  const rows = await db
    .select()
    .from(posts)
    .where(livePost)
    .orderBy(desc(posts.publishedAt))
    .limit(limit);
  return attachTags(rows);
}

export async function getPostBySlug(slug: string) {
  "use cache";
  cacheLife("max");
  cacheTag("posts");
  const [row] = await db.select().from(posts).where(and(livePost, eq(posts.slug, slug)));
  if (!row) return null;
  const [withTags] = await attachTags([row]);
  return withTags;
}

/** Up to `limit` other posts sharing at least one tag with the given post. */
export async function getRelatedPosts(postId: number, limit = 3) {
  "use cache";
  cacheLife("max");
  cacheTag("posts");
  const mine = db.select({ id: postTags.tagId }).from(postTags).where(eq(postTags.postId, postId));
  const ids = await db
    .selectDistinct({ id: postTags.postId })
    .from(postTags)
    .where(inArray(postTags.tagId, mine));
  const otherIds = ids.map((r) => r.id).filter((id) => id !== postId);
  if (otherIds.length === 0) return [];
  const rows = await db
    .select()
    .from(posts)
    .where(and(livePost, inArray(posts.id, otherIds)))
    .orderBy(desc(posts.publishedAt))
    .limit(limit);
  return attachTags(rows);
}

export async function getTagsInUse() {
  "use cache";
  cacheLife("max");
  cacheTag("posts");
  return db
    .selectDistinct({ name: tags.name, slug: tags.slug })
    .from(tags)
    .innerJoin(postTags, eq(postTags.tagId, tags.id))
    .innerJoin(posts, eq(posts.id, postTags.postId))
    .where(livePost)
    .orderBy(asc(tags.name));
}

/** NOT cached on purpose: arbitrary user text would create endless cache entries. */
export async function searchPosts(query: string) {
  const q = query.trim().slice(0, 100);
  if (!q) return [];
  // Escape LIKE wildcards so "100%" searches for a literal percent sign.
  const pattern = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
  const rows = await db
    .select()
    .from(posts)
    .where(
      and(
        livePost,
        or(ilike(posts.title, pattern), ilike(posts.excerpt, pattern), ilike(posts.content, pattern)),
      ),
    )
    .orderBy(desc(posts.publishedAt))
    .limit(30);
  return attachTags(rows);
}
