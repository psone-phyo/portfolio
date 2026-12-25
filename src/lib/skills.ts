import type { Project, Skill } from "@/db/schema";

/** "Laravel 12" -> "Laravel", "PHP 8.2" -> "PHP" */
export function withoutVersion(tech: string): string {
  return tech.replace(/\s+v?\d+(\.\d+)*$/i, "");
}

export type SkillGroup = { category: string; skills: string[] };

/** Skills by category. Categories keep the order in which they were first added in the dashboard. */
export function groupSkills(skills: Pick<Skill, "id" | "name" | "category">[]): SkillGroup[] {
  const groups = new Map<string, { firstId: number; skills: string[] }>();
  for (const s of skills) {
    const group = groups.get(s.category) ?? { firstId: s.id, skills: [] };
    group.firstId = Math.min(group.firstId, s.id);
    group.skills.push(s.name);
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
