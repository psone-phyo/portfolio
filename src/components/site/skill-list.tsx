import type { SkillGroup } from "@/lib/skills";

/** Every skill as plain text, one line per category: made to be scanned, or searched with Ctrl+F. */
export function SkillList({ groups }: { groups: SkillGroup[] }) {
  return (
    <dl className="border-b border-border">
      {groups.map((g) => (
        <div key={g.category} className="timetable gap-y-1 border-t border-border py-4">
          <dt className="text-lg font-semibold">{g.category}</dt>
          <dd className="text-pretty text-lg text-muted">{g.skills.join(", ")}</dd>
        </div>
      ))}
    </dl>
  );
}
