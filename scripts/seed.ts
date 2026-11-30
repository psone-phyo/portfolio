/*
  Dummy data for UI work. Run with `npm run db:seed`.
  Refuses to run if projects/posts/skills etc. already have rows, unless you
  pass `--reset`, which empties them first. An existing profile row and
  existing messages are never touched. Everything here is fake.
*/
import { loadEnvConfig } from "@next/env";
import { drizzle } from "drizzle-orm/postgres-js";
import { sql } from "drizzle-orm";
import postgres from "postgres";
import * as s from "../src/db/schema";

loadEnvConfig(process.cwd());

const url = process.env.MIGRATION_DATABASE_URL ?? process.env.DATABASE_URL;
if (!url) throw new Error("Set MIGRATION_DATABASE_URL or DATABASE_URL");

const client = postgres(url, { max: 1, prepare: false });
const db = drizzle(client, { schema: s });

const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000);
const dateStr = (n: number) => daysAgo(n).toISOString().slice(0, 10);

const lorem = (title: string) => `
<h2>${title}</h2>
<p>This is placeholder content so you can judge typography, spacing and long-form layout. Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
<p>Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in <a href="https://example.com">reprehenderit</a> in voluptate velit esse cillum dolore.</p>
<h3>Key points</h3>
<ul><li>Short bullet one</li><li>A somewhat longer bullet that wraps onto a second line to test list spacing in narrow viewports</li><li>Short bullet three</li></ul>
<blockquote><p>A pull quote, to see how block quotes look.</p></blockquote>
<pre><code>const answer = 42;\nconsole.log("hello, world");</code></pre>
<p>Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.</p>`;

async function main() {
  const reset = process.argv.includes("--reset");

  const counts = await Promise.all([
    db.$count(s.skills),
    db.$count(s.experiences),
    db.$count(s.projects),
    db.$count(s.posts),
    db.$count(s.tags),
    db.$count(s.pageViews),
  ]);
  if (counts.some((c) => c > 0)) {
    if (!reset) {
      console.log(
        "Tables already contain data. Re-run with --reset to wipe and reseed.",
      );
      return;
    }
    await db.execute(
      sql`truncate table post_tags, posts, tags, projects, experiences, skills, page_views restart identity cascade`,
    );
  }

  await db
    .insert(s.profile)
    .values({
      id: 1,
      name: "Pyae Sone Phyo",
      headline: "Full-stack developer building fast, accessible web apps",
      bio: "I build products end to end with Next.js, TypeScript and Postgres. I care about performance, clean UI and code that is easy to change.\n\nOutside of work I write about what I learn, tinker with side projects and contribute to open source.",
      location: "Yangon, Myanmar",
      socialLinks: [
        { label: "GitHub", url: "https://github.com/psone-phyo" },
        { label: "LinkedIn", url: "https://linkedin.com/in/example" },
        { label: "Email", url: "mailto:hello@example.com" },
      ],
    })
    .onConflictDoNothing(); // keep your real profile if it exists

  const skillData: [string, string[]][] = [
    ["Frontend", ["React", "Next.js", "TypeScript", "Tailwind CSS", "HTML & CSS", "Framer Motion"]],
    ["Backend", ["Node.js", "PostgreSQL", "Drizzle ORM", "REST APIs", "Supabase"]],
    ["DevOps", ["Docker", "Caddy", "GitHub Actions", "Linux", "Cloudflare"]],
    ["Tools", ["Git", "Figma", "VS Code", "Playwright"]],
  ];
  await db.insert(s.skills).values(
    skillData.flatMap(([category, names]) =>
      names.map((name, i) => ({ name, category, sortOrder: i })),
    ),
  );

  await db.insert(s.experiences).values([
    { company: "Acme Digital", role: "Senior Full-stack Developer", startDate: "2024-03-01", isCurrent: true, sortOrder: 0, description: "Lead a team of four shipping a customer portal on Next.js and Postgres. Cut page load time by 40% and introduced end-to-end testing." },
    { company: "Bright Studio", role: "Full-stack Developer", startDate: "2022-01-01", endDate: "2024-02-28", sortOrder: 1, description: "Built and maintained client websites and internal tools. Migrated a legacy PHP app to React and Node." },
    { company: "Pixel Labs", role: "Frontend Developer", startDate: "2020-06-01", endDate: "2021-12-31", sortOrder: 2, description: "Implemented design systems and responsive interfaces, with a focus on accessibility." },
    { company: "Freelance", role: "Web Developer", startDate: "2019-01-01", endDate: "2020-05-31", sortOrder: 3, description: "Delivered small business sites and landing pages for local clients." },
  ]);

  const projectData = [
    { slug: "taskflow", title: "TaskFlow", summary: "A kanban-style task manager with real-time collaboration and offline support.", tech: ["Next.js", "TypeScript", "PostgreSQL", "WebSockets"], featured: true },
    { slug: "weather-lens", title: "Weather Lens", summary: "A clean weather dashboard with hourly charts and location search.", tech: ["React", "Vite", "Chart.js"], featured: true },
    { slug: "shortly", title: "Shortly", summary: "A URL shortener with click analytics and custom slugs.", tech: ["Node.js", "Express", "Redis"], featured: true },
    { slug: "devnotes", title: "DevNotes", summary: "A markdown notes app with tags, search and keyboard shortcuts.", tech: ["Next.js", "Tiptap", "Supabase"], featured: false },
    { slug: "budget-buddy", title: "Budget Buddy", summary: "Personal finance tracker with monthly reports and CSV export.", tech: ["React", "Drizzle", "Tailwind CSS"], featured: false },
    { slug: "pixel-gallery", title: "Pixel Gallery", summary: "A fast masonry image gallery with lazy loading and a lightbox.", tech: ["Next.js", "Tailwind CSS"], featured: false },
    { slug: "draft-project", title: "Draft Project", summary: "An unpublished project, visible only in the dashboard.", tech: ["Go"], featured: false },
  ];
  await db.insert(s.projects).values(
    projectData.map((p, i) => ({
      slug: p.slug,
      title: p.title,
      summary: p.summary,
      content: lorem(`About ${p.title}`),
      techStack: p.tech,
      liveUrl: "https://example.com",
      repoUrl: "https://github.com/psone-phyo/example",
      featured: p.featured,
      published: p.slug !== "draft-project",
      sortOrder: i,
      createdAt: daysAgo(200 - i * 20),
    })),
  );

  const tagData = ["Next.js", "TypeScript", "Postgres", "DevOps", "CSS", "Career"];
  const insertedTags = await db
    .insert(s.tags)
    .values(tagData.map((name) => ({ name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-") })))
    .returning();
  const tagId = (n: string) => insertedTags.find((t) => t.name === n)!.id;

  const postData = [
    { slug: "cache-components-explained", title: "Cache Components in Next.js 16, explained", tags: ["Next.js", "TypeScript"], ago: 3 },
    { slug: "postgres-indexes-101", title: "Postgres indexes: what they are and when they help", tags: ["Postgres"], ago: 12 },
    { slug: "deploying-with-docker-and-caddy", title: "Deploying a Next.js app with Docker and Caddy", tags: ["DevOps", "Next.js"], ago: 25 },
    { slug: "tailwind-v4-tips", title: "Seven Tailwind v4 tips I wish I knew sooner", tags: ["CSS"], ago: 40 },
    { slug: "typescript-narrowing", title: "A practical guide to TypeScript narrowing", tags: ["TypeScript"], ago: 60 },
    { slug: "my-first-year-as-a-developer", title: "Lessons from my first year as a developer", tags: ["Career"], ago: 90 },
    { slug: "unpublished-draft", title: "An unpublished draft post", tags: ["Career"], ago: 1, draft: true },
  ];
  const insertedPosts = await db
    .insert(s.posts)
    .values(
      postData.map((p) => ({
        slug: p.slug,
        title: p.title,
        excerpt: `${p.title}. A short summary used on the blog list and in social previews.`,
        content: lorem(p.title),
        readingMinutes: 3 + (p.title.length % 7),
        published: !p.draft,
        publishedAt: p.draft ? null : daysAgo(p.ago),
        createdAt: daysAgo(p.ago + 1),
      })),
    )
    .returning();
  await db.insert(s.postTags).values(
    postData.flatMap((p) => {
      const id = insertedPosts.find((x) => x.slug === p.slug)!.id;
      return p.tags.map((t) => ({ postId: id, tagId: tagId(t) }));
    }),
  );

  await db.insert(s.messages).values([
    { name: "Aung Min", email: "aung@example.com", body: "Hi! Loved your TaskFlow project. Are you open to freelance work next month?", createdAt: daysAgo(0) },
    { name: "Sarah Lee", email: "sarah@example.com", body: "We have a senior frontend opening and your portfolio stood out. Could we schedule a quick call this week?", createdAt: daysAgo(1) },
    { name: "Kyaw Zin", email: "kyaw@example.com", body: "Great article on Postgres indexes. Quick question about partial indexes: do you have an example?", createdAt: daysAgo(3), isRead: true },
    { name: "Maria Gomez", email: "maria@example.com", body: "Hello, I'd like a quote for a small business website. Please let me know your rates.", createdAt: daysAgo(6), isRead: true },
    { name: "Tom Becker", email: "tom@example.com", body: "Found a typo on the About page. Otherwise looks fantastic!", createdAt: daysAgo(10), isRead: true },
    { name: "Hnin Wai", email: "hnin@example.com", body: "Can I ask you for a code review on my first Next.js project?", createdAt: daysAgo(15), isRead: true },
  ]);

  const pageKeys = [
    ["page", "/", 60], ["page", "/about", 20], ["page", "/projects", 35],
    ["page", "/blog", 30], ["page", "/contact", 10],
    ...projectData.filter((p) => p.slug !== "draft-project").map((p) => ["project", p.slug, 15] as const),
    ...postData.filter((p) => !p.draft).map((p) => ["post", p.slug, 18] as const),
  ] as const;
  const viewRows = pageKeys.flatMap(([kind, key, base]) =>
    Array.from({ length: 30 }, (_, d) => ({
      kind,
      key,
      day: dateStr(d),
      count: Math.max(1, Math.round(base * (0.4 + Math.random() * 1.2) * (1 - d / 60))),
    })),
  );
  await db.insert(s.pageViews).values(viewRows);

  console.log("Seeded: profile, 20 skills, 4 experiences, 7 projects, 7 posts, 6 tags, 6 messages, page views (30 days).");
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => client.end());
