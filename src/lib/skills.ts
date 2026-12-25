import type { Experience, Project, Skill } from "@/db/schema";

/*
  Finds proof for each skill in what is already written in the dashboard: a
  project's tech stack and write-up, or the description of a job. Names rarely
  match letter for letter ("Laravel" / "Laravel 12", "WebSockets (Socket.IO)" /
  "Socket.IO"), so they are compared word by word.
*/

/** "Laravel 12" -> "Laravel", "PHP 8.2" -> "PHP" */
export function withoutVersion(tech: string): string {
  return tech.replace(/\s+v?\d+(\.\d+)*$/i, "");
}

/** "Linux (Ubuntu)" can be written as either name. */
function names(skill: string): string[] {
  const [, outside, inside] = skill.match(/^(.*?)\s*\((.+)\)$/) ?? [];
  return inside ? [outside, inside] : [skill];
}

/*
  Splits text into words, keeping the characters that belong to tech names:
  "Node.js", "C++", "C#". The hyphen is kept too, so the "Express-bus" ticketing
  platform is never mistaken for the Express framework. Case matters for the
  same reason ("Go" the language, "go" the verb).
*/
function words(text: string): string[] {
  return text
    .split(/[^A-Za-z0-9.+#-]+/)
    .map((w) => w.replace(/^[.-]+|[.-]+$/g, ""))
    .filter(Boolean);
}

function mentions(text: string[], skill: string): boolean {
  return names(skill).some((name) => {
    const wanted = words(name);
    return wanted.length > 0 && text.some((_, i) => wanted.every((w, j) => text[i + j] === w));
  });
}

export type SkillGroup = {
  category: string;
  skills: { name: string; proof: { label: string; href: string }[] }[];
};

/**
 * Skills by category, each with the projects and jobs that show it in use.
 * Categories keep the order in which they were first added in the dashboard.
 */
export function groupSkills(
  skills: Pick<Skill, "id" | "name" | "category">[],
  projects: Pick<Project, "slug" | "title" | "techStack" | "content">[],
  jobs: Pick<Experience, "company" | "description">[],
): SkillGroup[] {
  const sources = [
    ...projects.map((p) => ({
      label: p.title,
      href: `/projects/${p.slug}`,
      text: words([...p.techStack, p.content.replace(/<[^>]+>/g, " ")].join(" ; ")),
    })),
    ...jobs.map((j) => ({ label: `my job at ${j.company}`, href: "/about#experience", text: words(j.description) })),
  ];

  const groups = new Map<string, { firstId: number; skills: SkillGroup["skills"] }>();
  for (const s of skills) {
    const group = groups.get(s.category) ?? { firstId: s.id, skills: [] };
    group.firstId = Math.min(group.firstId, s.id);
    group.skills.push({
      name: s.name,
      proof: sources.filter((x) => mentions(x.text, s.name)).map(({ label, href }) => ({ label, href })),
    });
    groups.set(s.category, group);
  }
  return [...groups.entries()]
    .sort(([, a], [, b]) => a.firstId - b.firstId)
    .map(([category, g]) => ({ category, skills: g.skills }));
}

/**
 * Technologies used by at least two projects, in the order the projects show
 * them: the filters worth offering. A filter that finds one project is no filter.
 */
export function commonTech(projects: Pick<Project, "techStack">[]): { name: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const p of projects) {
    for (const name of new Set(p.techStack.map(withoutVersion))) counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts].filter(([, count]) => count > 1).map(([name, count]) => ({ name, count }));
}
