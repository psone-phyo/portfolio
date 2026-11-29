import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { PageHeader } from "@/components/dash/form-bits-server";
import { ProjectForm } from "../form";

export const metadata: Metadata = { title: "Edit project" };

export default async function EditProjectPage(props: PageProps<"/dashboard/projects/[id]">) {
  await requireAdmin();
  const { id } = await props.params;

  let project = null;
  if (id !== "new") {
    const numeric = Number(id);
    if (!Number.isInteger(numeric)) notFound();
    [project] = await db.select().from(projects).where(eq(projects.id, numeric));
    if (!project) notFound();
  }

  return (
    <>
      <PageHeader title={project ? "Edit project" : "New project"} />
      <ProjectForm project={project ?? null} />
    </>
  );
}
