import { sql } from "drizzle-orm";
import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

/*
  Every table calls .enableRLS(). Row Level Security makes Postgres deny all
  access through Supabase's public API unless a policy allows it. Our server
  connects as the table owner, which bypasses RLS, so the app is unaffected,
  while anyone holding the public (publishable) key can read nothing.
*/

// ---------------------------------------------------------------- profile
// Exactly one row (id = 1). Holds everything shown on Home / About.
export type SocialLink = { label: string; url: string };

export const profile = pgTable("profile", {
  id: integer("id").primaryKey().default(1),
  name: text("name").notNull().default(""),
  headline: text("headline").notNull().default(""),
  bio: text("bio").notNull().default(""),
  location: text("location").notNull().default(""),
  avatarUrl: text("avatar_url"),
  resumeUrl: text("resume_url"),
  logoUrl: text("logo_url"), // null => the pixel P (lib/logo.ts)
  faviconUrl: text("favicon_url"), // null => app/icon.tsx and app/apple-icon.tsx
  socialLinks: jsonb("social_links")
    .$type<SocialLink[]>()
    .notNull()
    .default(sql`'[]'::jsonb`),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
}).enableRLS();

// ----------------------------------------------------------------- skills
export const skills = pgTable("skills", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  category: text("category").notNull().default("Other"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
}).enableRLS();

// ------------------------------------------------------------ experiences
export const experiences = pgTable("experiences", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  company: text("company").notNull(),
  role: text("role").notNull(),
  startDate: date("start_date").notNull(),
  endDate: date("end_date"), // null + isCurrent => "Present"
  isCurrent: boolean("is_current").notNull().default(false),
  description: text("description").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
}).enableRLS();

// --------------------------------------------------------------- projects
export const projects = pgTable(
  "projects",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    summary: text("summary").notNull().default(""),
    content: text("content").notNull().default(""), // sanitized HTML from Tiptap
    coverImage: text("cover_image"),
    gallery: text("gallery").array().notNull().default(sql`'{}'::text[]`),
    techStack: text("tech_stack").array().notNull().default(sql`'{}'::text[]`),
    liveUrl: text("live_url"),
    repoUrl: text("repo_url"),
    featured: boolean("featured").notNull().default(false),
    published: boolean("published").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("projects_published_sort_idx").on(t.published, t.sortOrder)],
).enableRLS();

// ------------------------------------------------------------------ posts
export const posts = pgTable(
  "posts",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    excerpt: text("excerpt").notNull().default(""),
    content: text("content").notNull().default(""), // sanitized HTML from Tiptap
    coverImage: text("cover_image"),
    readingMinutes: integer("reading_minutes").notNull().default(1),
    published: boolean("published").notNull().default(false),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("posts_published_at_idx").on(t.published, t.publishedAt)],
).enableRLS();

// ------------------------------------------------------------------- tags
export const tags = pgTable("tags", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull().unique(),
  slug: text("slug").notNull().unique(),
}).enableRLS();

// Many-to-many join table: one post has many tags, one tag has many posts.
export const postTags = pgTable(
  "post_tags",
  {
    postId: integer("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    tagId: integer("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.postId, t.tagId] })],
).enableRLS();

// --------------------------------------------------------------- messages
export const messages = pgTable("messages", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  body: text("body").notNull(),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
}).enableRLS();

// ------------------------------------------------------------- page views
// One row per (kind, key, day). We increment a counter instead of storing a
// row per visit, so the table stays tiny and holds no personal data.
export const pageViews = pgTable(
  "page_views",
  {
    kind: text("kind").notNull(), // 'page' | 'post' | 'project'
    key: text("key").notNull(), // path or slug
    day: date("day").notNull(),
    count: integer("count").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.kind, t.key, t.day] })],
).enableRLS();

export type Profile = typeof profile.$inferSelect;
export type Skill = typeof skills.$inferSelect;
export type Experience = typeof experiences.$inferSelect;
export type Project = typeof projects.$inferSelect;
export type Post = typeof posts.$inferSelect;
export type Tag = typeof tags.$inferSelect;
export type Message = typeof messages.$inferSelect;
