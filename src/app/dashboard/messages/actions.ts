"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { messages } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { str } from "@/lib/action-state";

export async function toggleRead(formData: FormData) {
  await requireAdmin();
  const id = Number(str(formData, "id"));
  if (!Number.isInteger(id)) return;
  const [row] = await db.select().from(messages).where(eq(messages.id, id));
  if (!row) return;
  await db.update(messages).set({ isRead: !row.isRead }).where(eq(messages.id, id));
  // Messages are not public or cached, so we only refresh the dashboard pages
  // (unread badge in the layout + this list).
  revalidatePath("/dashboard", "layout");
}

export async function deleteMessage(formData: FormData) {
  await requireAdmin();
  const id = Number(str(formData, "id"));
  if (!Number.isInteger(id)) return;
  await db.delete(messages).where(eq(messages.id, id));
  revalidatePath("/dashboard", "layout");
}
