import Link from "next/link";
import { ArrowRight, Download } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Reveal } from "@/components/site/reveal";
import { PostCard, ProjectCard } from "@/components/site/cards";
import { getFeaturedProjects, getLatestPosts, getProfile } from "@/lib/queries/public";
import { cn } from "@/lib/utils";

export default async function Home() {
  // All three are cached ('use cache'), so they're part of the static shell.
  const [profile, projects, posts] = await Promise.all([
    getProfile(),
    getFeaturedProjects(),
    getLatestPosts(3),
  ]);

  return (
    <>
      <section className="flex flex-col gap-5 py-12 sm:py-20">
        <p className="font-mono text-sm text-accent">$ whoami</p>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">
          {profile?.name || "Welcome"}
        </h1>
        <p className="max-w-2xl text-lg text-muted sm:text-xl">
          {profile?.headline || "Set up your profile from the dashboard."}
        </p>
        {profile?.bio ? <p className="max-w-2xl text-muted">{profile.bio}</p> : null}
        <div className="flex flex-wrap gap-3 pt-2">
          <Link href="/projects" className={buttonVariants({ size: "lg" })}>
            View projects <ArrowRight size={16} />
          </Link>
          <Link href="/contact" className={buttonVariants({ variant: "outline", size: "lg" })}>
            Get in touch
          </Link>
          {profile?.resumeUrl ? (
            <a
              href={profile.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ variant: "ghost", size: "lg" }))}
            >
              <Download size={16} /> Resume
            </a>
          ) : null}
        </div>
      </section>

      {projects.length > 0 && (
        <Reveal className="py-8">
          <div className="mb-5 flex items-end justify-between">
            <h2 className="text-2xl font-semibold">Featured projects</h2>
            <Link href="/projects" className="text-sm text-accent-glow hover:underline">
              All projects
            </Link>
          </div>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <li key={p.id}>
                <ProjectCard project={p} />
              </li>
            ))}
          </ul>
        </Reveal>
      )}

      {posts.length > 0 && (
        <Reveal className="py-8">
          <div className="mb-5 flex items-end justify-between">
            <h2 className="text-2xl font-semibold">Latest writing</h2>
            <Link href="/blog" className="text-sm text-accent-glow hover:underline">
              All posts
            </Link>
          </div>
          <ul className="grid gap-4">
            {posts.map((p) => (
              <li key={p.id}>
                <PostCard post={p} />
              </li>
            ))}
          </ul>
        </Reveal>
      )}
    </>
  );
}
