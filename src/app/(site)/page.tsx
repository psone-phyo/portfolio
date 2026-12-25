import type { Metadata } from "next";
import { ExperienceList } from "@/components/site/experience-list";
import { Hero } from "@/components/site/hero";
import { HireBand } from "@/components/site/hire-band";
import { Key } from "@/components/site/key";
import { PostRow } from "@/components/site/post-row";
import { ProjectRow } from "@/components/site/project-row";
import { Section } from "@/components/site/section";
import { SkillBoard } from "@/components/site/skill-board";
import { groupSkills } from "@/lib/skills";
import { paragraphs, splitBullets } from "@/lib/text";
import { getExperiences, getLatestPosts, getProfile, getPublishedProjects, getSkills } from "@/lib/queries/public";

const TOP_BULLETS = 3; // per job; the About page has the rest

/** What search results and link previews say about me: the profile, not a slogan. */
export async function generateMetadata(): Promise<Metadata> {
  const profile = await getProfile();
  if (!profile?.name) return {};
  return { description: [profile.headline, paragraphs(profile.bio).at(-1)].filter(Boolean).join(". ") };
}

/*
  Ordered for someone deciding in a minute whether to call me: who, where and
  when (hero), proof from a real job, projects, skills, and how to reach me.
*/
export default async function Home() {
  // All cached ('use cache'), so they're part of the static shell.
  const [profile, experiences, projects, skills, posts] = await Promise.all([
    getProfile(),
    getExperiences(),
    getPublishedProjects(),
    getSkills(),
    getLatestPosts(3),
  ]);
  const featured = projects.filter((p) => p.featured).slice(0, 4);
  const hasMore = experiences.some((job) => splitBullets(job.description).bullets.length > TOP_BULLETS);

  return (
    <>
      <Hero profile={profile} />

      {experiences.length > 0 && (
        <Section
          id="experience"
          title="Experience"
          action={hasMore ? <Key href="/about#experience" label="Full work history" trailingIcon="arrow" /> : null}
        >
          <ExperienceList items={experiences} maxBullets={TOP_BULLETS} />
        </Section>
      )}

      {featured.length > 0 && (
        <Section
          id="projects"
          title="Projects"
          action={
            projects.length > featured.length ? (
              <Key href="/projects" label={`All ${projects.length} projects`} trailingIcon="arrow" />
            ) : null
          }
        >
          <ul className="border-b border-border">
            {featured.map((p) => (
              <li key={p.id} className="border-t border-border">
                <ProjectRow project={p} />
              </li>
            ))}
          </ul>
        </Section>
      )}

      {skills.length > 0 && (
        <Section id="skills" title="Skills" note="Pick a bright one to see where I used it.">
          <SkillBoard groups={groupSkills(skills, projects, experiences)} />
        </Section>
      )}

      {posts.length > 0 && (
        <Section id="writing" title="Writing" action={<Key href="/blog" label="All posts" trailingIcon="arrow" />}>
          <ul className="border-b border-border">
            {posts.map((p) => (
              <li key={p.id} className="border-t border-border">
                <PostRow post={p} />
              </li>
            ))}
          </ul>
        </Section>
      )}

      <HireBand />
    </>
  );
}
