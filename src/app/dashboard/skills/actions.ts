"use server";

import { updateTag } from "next/cache";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { skills } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { fromZod, str, type ActionState } from "@/lib/action-state";
import { moveId } from "@/lib/reorder";

const schema = z.object({
  name: z.string().min(1, "Name is required").max(60),
  category: z.string().min(1, "Category is required").max(40),
});

export async function addSkill(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = schema.safeParse({ name: str(formData, "name"), category: str(formData, "category") });
  if (!parsed.success) return fromZod(parsed.error);

  const same = await db.select({ id: skills.id }).from(skills).where(eq(skills.category, parsed.data.category));
  await db.insert(skills).values({ ...parsed.data, sortOrder: same.length });
  updateTag("skills");
  return { ok: true };
}

export async function deleteSkill(formData: FormData) {
  await requireAdmin();
  const id = Number(str(formData, "id"));
  if (!Number.isInteger(id)) return;
  await db.delete(skills).where(eq(skills.id, id));
  updateTag("skills");
}

export async function moveSkill(formData: FormData) {
  await requireAdmin();
  const id = Number(str(formData, "id"));
  const dir = str(formData, "dir") === "up" ? "up" : "down";
  if (!Number.isInteger(id)) return;

  const [current] = await db.select().from(skills).where(eq(skills.id, id));
  if (!current) return;
  // Reorder only within the same category.
  const siblings = await db
    .select({ id: skills.id })
    .from(skills)
    .where(eq(skills.category, current.category))
    .orderBy(asc(skills.sortOrder), asc(skills.id));

  const order = moveId(siblings.map((s) => s.id), id, dir);
  await db.transaction(async (tx) => {
    for (const [index, skillId] of order.entries()) {
      await tx.update(skills).set({ sortOrder: index }).where(eq(skills.id, skillId));
    }
  });
  updateTag("skills");
}
