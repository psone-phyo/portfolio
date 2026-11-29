"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { profile } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { fromZod, orNull, str, type ActionState } from "@/lib/action-state";

const httpUrl = z.url({ protocol: /^https?$/ });

const schema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  headline: z.string().max(200),
  bio: z.string().max(3000),
  location: z.string().max(100),
  avatarUrl: z.union([httpUrl, z.literal("")]),
  resumeUrl: z.union([httpUrl, z.literal("")]),
  socialLinks: z.array(z.object({ label: z.string().min(1).max(40), url: httpUrl })).max(12),
});

export async function saveProfile(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin(); // Server Actions are public endpoints: ALWAYS check first

  let socialLinks: unknown = [];
  try {
    socialLinks = JSON.parse(str(formData, "socialLinks") || "[]");
  } catch {
    return { error: "Invalid social links." };
  }

  const parsed = schema.safeParse({
    name: str(formData, "name"),
    headline: str(formData, "headline"),
    bio: str(formData, "bio"),
    location: str(formData, "location"),
    avatarUrl: str(formData, "avatarUrl"),
    resumeUrl: str(formData, "resumeUrl"),
    socialLinks,
  });
  if (!parsed.success) return fromZod(parsed.error);

  const d = parsed.data;
  const values = {
    name: d.name,
    headline: d.headline,
    bio: d.bio,
    location: d.location,
    avatarUrl: orNull(d.avatarUrl),
    resumeUrl: orNull(d.resumeUrl),
    socialLinks: d.socialLinks,
    updatedAt: new Date(),
  };

  // Single-row table: insert id=1, or update it if it already exists.
  await db.insert(profile).values({ id: 1, ...values }).onConflictDoUpdate({ target: profile.id, set: values });

  updateTag("profile"); // public Home/About/Resume/footer refresh on the next request
  return { ok: true };
}
