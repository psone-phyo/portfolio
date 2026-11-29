"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { experiences } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { fromZod, str, type ActionState } from "@/lib/action-state";

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a valid date");

const schema = z
  .object({
    company: z.string().min(1, "Company is required").max(120),
    role: z.string().min(1, "Role is required").max(120),
    startDate: day,
    endDate: z.union([day, z.literal("")]),
    isCurrent: z.boolean(),
    description: z.string().max(3000),
  })
  .refine((v) => v.isCurrent || v.endDate !== "", {
    path: ["endDate"],
    message: "Add an end date, or tick “I currently work here”",
  })
  .refine((v) => v.isCurrent || v.endDate === "" || v.endDate >= v.startDate, {
    path: ["endDate"],
    message: "End date must be after the start date",
  });

export async function saveExperience(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();

  const parsed = schema.safeParse({
    company: str(formData, "company"),
    role: str(formData, "role"),
    startDate: str(formData, "startDate"),
    endDate: str(formData, "endDate"),
    isCurrent: formData.get("isCurrent") === "on",
    description: str(formData, "description"),
  });
  if (!parsed.success) return fromZod(parsed.error);

  const d = parsed.data;
  const values = {
    company: d.company,
    role: d.role,
    startDate: d.startDate,
    endDate: d.isCurrent ? null : d.endDate,
    isCurrent: d.isCurrent,
    description: d.description,
  };

  const id = Number(str(formData, "id"));
  if (Number.isInteger(id) && id > 0) {
    await db.update(experiences).set(values).where(eq(experiences.id, id));
  } else {
    await db.insert(experiences).values(values);
  }

  updateTag("experiences");
  redirect("/dashboard/experience");
}

export async function deleteExperience(formData: FormData) {
  await requireAdmin();
  const id = Number(str(formData, "id"));
  if (!Number.isInteger(id)) return;
  await db.delete(experiences).where(eq(experiences.id, id));
  updateTag("experiences");
}
