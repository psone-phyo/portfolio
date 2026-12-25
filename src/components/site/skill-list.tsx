import type { SkillGroup } from "@/lib/skills";
import { Neon } from "./neon";

/** Skills in one panel per category. The neon is decoration: every word is readable without it. */
export function SkillList({ groups }: { groups: SkillGroup[] }) {
  return (
    <Neon className="neon">
      {groups.map((g) => (
        <section key={g.category} className="neon-panel">
          <h3 className="px-2.5 text-muted">{g.category}</h3>
          <ul className="mt-2 flex flex-wrap gap-1 text-lg font-semibold sm:text-xl">
            {g.skills.map((name) => (
              <li key={name} className="neon-skill">
                {name}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Neon>
  );
}
