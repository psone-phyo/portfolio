import type { Metadata } from "next";
import Image from "next/image";
import { Emphasis } from "@/components/site/emphasis";
import { ExperienceList } from "@/components/site/experience-list";
import { HireBand } from "@/components/site/hire-band";
import { PageTitle } from "@/components/site/page-title";
import { Section } from "@/components/site/section";
import { SkillBoard } from "@/components/site/skill-board";
import { groupSkills } from "@/lib/skills";
import { paragraphs } from "@/lib/text";
import { getExperiences, getProfile, getPublishedProjects, getSkills } from "@/lib/queries/public";

export const metadata: Metadata = {
  title: "About",
  description: "Background, work experience and skills.",
};

export default async function AboutPage() {
  const [profile, skills, experiences, projects] = await Promise.all([
    getProfile(),
    getSkills(),
    getExperiences(),
    getPublishedProjects(),
  ]);
  const [lead, ...rest] = paragraphs(profile?.bio);

  return (
    <>
      <div className="wrap">
        <PageTitle>About</PageTitle>
        <p className="max-w-[34ch] text-pretty text-[clamp(1.5rem,3.5vw,2.875rem)] font-semibold leading-[1.18]">
          {lead || "Add a short description of yourself in the dashboard."}
        </p>
        <div className="timetable mt-10 gap-y-8 sm:mt-16">
          {profile?.avatarUrl ? (
            <div className="relative aspect-[4/5] w-44 overflow-hidden rounded-md bg-raised sm:w-64 lg:w-[calc(100%-6rem)]">
              <Image
                src={profile.avatarUrl}
                alt={`Portrait of ${profile.name}`}
                fill
                sizes="(min-width: 1024px) 28rem, 16rem"
                className="object-cover object-top"
              />
            </div>
          ) : null}
          <div className="space-y-6 text-pretty text-lg leading-relaxed text-muted sm:text-xl sm:leading-relaxed lg:col-start-2">
            {rest.map((p) => (
              <p key={p} className="whitespace-pre-line">
                <Emphasis text={p} />
              </p>
            ))}
          </div>
        </div>
      </div>

      {experiences.length > 0 && (
        <Section id="experience" title="Experience">
          <ExperienceList items={experiences} />
        </Section>
      )}

      {skills.length > 0 && (
        <Section id="skills" title="Skills" note="Pick a bright one to see where I used it.">
          <SkillBoard groups={groupSkills(skills, projects, experiences)} />
        </Section>
      )}

      <HireBand />
    </>
  );
}
