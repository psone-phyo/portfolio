import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { profile } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { PageHeader } from "@/components/dash/form-bits-server";
import { ProfileForm } from "./form";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  // Layouts do NOT re-run when you navigate between pages, so every page checks too.
  await requireAdmin();
  const [row] = await db.select().from(profile).where(eq(profile.id, 1));
  return (
    <>
      <PageHeader title="Profile" description="Your name, bio, portrait, resume, logo and tab icon. Email, LinkedIn and GitHub are fixed in src/lib/site.ts." />
      <ProfileForm profile={row ?? null} />
    </>
  );
}
