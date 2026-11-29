import type { Metadata } from "next";
import { Reveal } from "@/components/site/reveal";
import { Badge, Card } from "@/components/ui/card";
import { getExperiences, getProfile, getSkills } from "@/lib/queries/public";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "About",
  description: "Background, skills and work experience.",
};

export default async function AboutPage() {
  const [profile, skills, experiences] = await Promise.all([
    getProfile(),
    getSkills(),
    getExperiences(),
  ]);

  // Group skills by category: { "Languages": [...], "Tools": [...] }
  const byCategory = new Map<string, typeof skills>();
  for (const s of skills) {
    byCategory.set(s.category, [...(byCategory.get(s.category) ?? []), s]);
  }

  return (
    <div className="space-y-14">
      <section>
        <h1 className="text-3xl font-semibold">About</h1>
        <p className="mt-4 max-w-2xl whitespace-pre-line text-muted">
          {profile?.bio || "Add a short description of yourself in the dashboard."}
        </p>
        {profile?.location ? (
          <p className="mt-3 font-mono text-sm text-accent-glow">{profile.location}</p>
        ) : null}
      </section>

      {byCategory.size > 0 && (
        <Reveal>
          <h2 className="mb-4 text-2xl font-semibold">Skills</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {[...byCategory.entries()].map(([category, items]) => (
              <Card key={category}>
                <h3 className="mb-3 font-mono text-sm text-muted">{category}</h3>
                <ul className="flex flex-wrap gap-2">
                  {items.map((s) => (
                    <li key={s.id}>
                      <Badge>{s.name}</Badge>
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </Reveal>
      )}

      {experiences.length > 0 && (
        <Reveal>
          <h2 className="mb-4 text-2xl font-semibold">Experience</h2>
          <ol className="space-y-6 border-l border-border pl-6">
            {experiences.map((e) => (
              <li key={e.id} className="relative">
                <span className="absolute -left-[31px] top-1.5 size-2.5 rounded-full bg-accent" aria-hidden />
                <p className="font-mono text-xs text-muted">
                  {formatDate(e.startDate, false)} – {e.isCurrent || !e.endDate ? "Present" : formatDate(e.endDate, false)}
                </p>
                <h3 className="mt-1 text-lg font-semibold">
                  {e.role} <span className="text-accent-glow">@ {e.company}</span>
                </h3>
                {e.description ? (
                  <p className="mt-1 whitespace-pre-line text-sm text-muted">{e.description}</p>
                ) : null}
              </li>
            ))}
          </ol>
        </Reveal>
      )}
    </div>
  );
}
