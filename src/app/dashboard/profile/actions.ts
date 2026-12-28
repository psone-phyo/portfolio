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
  logoUrl: z.union([httpUrl, z.literal("")]),
  faviconUrl: z.union([httpUrl, z.literal("")]),
});

export async function saveProfile(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin(); // Server Actions are public endpoints: ALWAYS check first

  const parsed = schema.safeParse({
    name: str(formData, "name"),
    headline: str(formData, "headline"),
    bio: str(formData, "bio"),
    location: str(formData, "location"),
    avatarUrl: str(formData, "avatarUrl"),
    resumeUrl: str(formData, "resumeUrl"),
    logoUrl: str(formData, "logoUrl"),
    faviconUrl: str(formData, "faviconUrl"),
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
    logoUrl: orNull(d.logoUrl),
    faviconUrl: orNull(d.faviconUrl),
    updatedAt: new Date(),
  };

  // Single-row table: insert id=1, or update it if it already exists.
  await db.insert(profile).values({ id: 1, ...values }).onConflictDoUpdate({ target: profile.id, set: values });

  updateTag("profile"); // the public pages refresh on the next request
  return { ok: true };
}
