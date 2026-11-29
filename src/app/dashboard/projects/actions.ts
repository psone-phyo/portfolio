"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { asc, count, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { fromZod, orNull, splitList, str, type ActionState } from "@/lib/action-state";
import { sanitizeRichText } from "@/lib/html";
import { isUniqueViolation } from "@/lib/db-errors";
import { moveId } from "@/lib/reorder";
import { slugify } from "@/lib/utils";

const httpUrl = z.url({ protocol: /^https?$/ });
const optionalUrl = z.union([httpUrl, z.literal("")]);

const schema = z.object({
  title: z.string().min(1, "Title is required").max(150),
  slug: z.string().min(1, "Slug is required").max(80),
  summary: z.string().max(400),
  content: z.string().max(200_000),
  coverImage: optionalUrl,
  gallery: z.array(httpUrl).max(20),
  techStack: z.array(z.string().max(40)).max(30),
  liveUrl: optionalUrl,
  repoUrl: optionalUrl,
});

export async function saveProject(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();

  const title = str(formData, "title");
  const parsed = schema.safeParse({
    title,
    slug: slugify(str(formData, "slug") || title),
    summary: str(formData, "summary"),
    content: sanitizeRichText(String(formData.get("content") ?? "")),
    coverImage: str(formData, "coverImage"),
    gallery: formData.getAll("gallery").filter((v): v is string => typeof v === "string" && v !== ""),
    techStack: splitList(str(formData, "techStack")),
    liveUrl: str(formData, "liveUrl"),
    repoUrl: str(formData, "repoUrl"),
  });
  if (!parsed.success) return fromZod(parsed.error);

  const d = parsed.data;
  const values = {
    title: d.title,
    slug: d.slug,
    summary: d.summary,
    content: d.content,
    coverImage: orNull(d.coverImage),
    gallery: d.gallery,
    techStack: d.techStack,
    liveUrl: orNull(d.liveUrl),
    repoUrl: orNull(d.repoUrl),
    featured: formData.get("featured") === "on",
    published: formData.get("published") === "on",
    updatedAt: new Date(),
  };

  const id = Number(str(formData, "id"));
  try {
    if (Number.isInteger(id) && id > 0) {
      await db.update(projects).set(values).where(eq(projects.id, id));
    } else {
      const [{ n }] = await db.select({ n: count() }).from(projects);
      await db.insert(projects).values({ ...values, sortOrder: n }); // new ones go to the end
    }
  } catch (error) {
    // The database enforces uniqueness; we turn its error into a friendly message.
    if (isUniqueViolation(error)) {
      return { error: "Please fix the highlighted fields.", fieldErrors: { slug: ["That slug is already used"] } };
    }
    throw error;
  }

  updateTag("projects");
  redirect("/dashboard/projects"); // redirect() throws on purpose, so it stays outside try/catch
}

export async function toggleProject(formData: FormData) {
  await requireAdmin();
  const id = Number(str(formData, "id"));
  const field = str(formData, "field");
  if (!Number.isInteger(id) || (field !== "published" && field !== "featured")) return;

  const [row] = await db.select().from(projects).where(eq(projects.id, id));
  if (!row) return;
  await db.update(projects).set({ [field]: !row[field], updatedAt: new Date() }).where(eq(projects.id, id));
  updateTag("projects");
}

export async function moveProject(formData: FormData) {
  await requireAdmin();
  const id = Number(str(formData, "id"));
  const dir = str(formData, "dir") === "up" ? "up" : "down";
  if (!Number.isInteger(id)) return;

  const all = await db.select({ id: projects.id }).from(projects).orderBy(asc(projects.sortOrder), asc(projects.id));
  const order = moveId(all.map((p) => p.id), id, dir);
  await db.transaction(async (tx) => {
    for (const [index, projectId] of order.entries()) {
      await tx.update(projects).set({ sortOrder: index }).where(eq(projects.id, projectId));
    }
  });
  updateTag("projects");
}

export async function deleteProject(formData: FormData) {
  await requireAdmin();
  const id = Number(str(formData, "id"));
  if (!Number.isInteger(id)) return;
  await db.delete(projects).where(eq(projects.id, id));
  updateTag("projects");
}
