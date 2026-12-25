import type { Metadata } from "next";
import { HireBand } from "@/components/site/hire-band";
import { PageTitle } from "@/components/site/page-title";
import { ProjectList } from "@/components/site/project-list";
import { commonTech } from "@/lib/skills";
import { getPublishedProjects } from "@/lib/queries/public";

export const metadata: Metadata = {
  title: "Projects",
  description: "Web apps, APIs and packages I have built, with source code.",
};

export default async function ProjectsPage() {
  const projects = await getPublishedProjects();
  const withCode = projects.filter((p) => p.repoUrl).length;

  return (
    <>
      <div className="wrap">
        <PageTitle>Projects</PageTitle>
        {projects.length === 0 ? (
          <p className="text-lg text-muted">No projects published yet.</p>
        ) : (
          <>
            {withCode > 0 ? (
              <p className="-mt-4 mb-8 text-lg text-muted">
                {withCode} of {projects.length} have their source code on GitHub.
              </p>
            ) : null}
            <h2 className="sr-only">All projects</h2>
            <ProjectList
              // Only what a row shows: the long write-ups would be sent to the browser for nothing.
              projects={projects.map(({ id, slug, title, summary, techStack, coverImage, repoUrl }) => ({
                id, slug, title, summary, techStack, coverImage, repoUrl,
              }))}
              filters={commonTech(projects)}
            />
          </>
        )}
      </div>
      <HireBand />
    </>
  );
}
