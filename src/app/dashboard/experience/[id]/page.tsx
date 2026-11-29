import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { experiences } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { PageHeader } from "@/components/dash/form-bits-server";
import { ExperienceForm } from "../form";

export const metadata: Metadata = { title: "Edit experience" };

// One page for both "/new" and "/<id>": the id segment is either the word "new" or a number.
export default async function EditExperiencePage(props: PageProps<"/dashboard/experience/[id]">) {
  await requireAdmin();
  const { id } = await props.params;

  let experience = null;
  if (id !== "new") {
    const numeric = Number(id);
    if (!Number.isInteger(numeric)) notFound();
    [experience] = await db.select().from(experiences).where(eq(experiences.id, numeric));
    if (!experience) notFound();
  }

  return (
    <>
      <PageHeader title={experience ? "Edit experience" : "Add experience"} />
      <ExperienceForm experience={experience ?? null} />
    </>
  );
}
