import type { Metadata } from "next";
import { ProjectCard } from "@/components/site/cards";
import { getPublishedProjects } from "@/lib/queries/public";

export const metadata: Metadata = {
  title: "Projects",
  description: "Things I have built.",
};

export default async function ProjectsPage() {
  const projects = await getPublishedProjects();
  return (
    <>
      <h1 className="text-3xl font-semibold">Projects</h1>
      <p className="mt-2 text-muted">Things I have built.</p>
      {projects.length === 0 ? (
        <p className="mt-10 text-muted">Nothing here yet.</p>
      ) : (
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <li key={p.id}>
              <ProjectCard project={p} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
