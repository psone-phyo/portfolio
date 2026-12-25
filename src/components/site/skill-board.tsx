"use client";

import Link from "next/link";
import { useState } from "react";
import type { SkillGroup } from "@/lib/skills";

/**
 * Every skill, with proof: pointing at one (or tapping it, or tabbing to it)
 * shows where I used it on the strip at the bottom. The choice stays when the
 * pointer leaves, so there is time to reach the links on the strip.
 */
export function SkillBoard({ groups }: { groups: SkillGroup[] }) {
  const proven = groups.flatMap((g) => g.skills).filter((s) => s.proof.length > 0);
  const [picked, setPicked] = useState(proven[0]?.name ?? null);
  const active = proven.find((s) => s.name === picked);

  return (
    <div>
      <dl className="border-b border-border">
        {groups.map((g) => (
          <div key={g.category} className="timetable border-t border-border py-4">
            <dt className="text-lg sm:text-xl lg:py-[0.3rem]">{g.category}</dt>
            <dd>
              <ul className="-mx-2.5 flex flex-wrap gap-y-1 text-lg sm:text-xl">
                {g.skills.map((s) => (
                  <li key={s.name}>
                    {s.proof.length > 0 ? (
                      <button
                        type="button"
                        aria-pressed={s.name === picked}
                        onClick={() => setPicked(s.name)}
                        onFocus={() => setPicked(s.name)}
                        onPointerEnter={(e) => e.pointerType === "mouse" && setPicked(s.name)}
                        className="skill"
                      >
                        {s.name}
                      </button>
                    ) : (
                      <span className="skill">{s.name}</span>
                    )}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>

      {active ? (
        <div role="status" className="on-blue sticky bottom-0 z-10 overflow-hidden [perspective:40rem]">
          <p key={active.name} className="strip-turn flex flex-wrap gap-x-5 gap-y-1 px-4 py-4 sm:px-5 sm:text-lg">
            <span>
              <b className="font-bold [font-stretch:112%]">{active.name}</b>, used in
            </span>
            {active.proof.map((p) => (
              <Link key={p.label} href={p.href} className="underline decoration-1 underline-offset-4 hover:decoration-2">
                {p.label}
              </Link>
            ))}
          </p>
        </div>
      ) : null}
    </div>
  );
}
