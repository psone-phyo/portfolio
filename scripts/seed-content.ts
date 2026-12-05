/*
  Real portfolio content (profile, skills, experience, projects).
  Run with `npm run db:content`.

  Replaces ALL rows in skills, experiences and projects with the data below,
  and updates the profile text and links. The profile's avatar and resume file,
  blog posts, messages and page views are not touched.
*/
import { loadEnvConfig } from "@next/env";
import { drizzle } from "drizzle-orm/postgres-js";
import { eq, sql } from "drizzle-orm";
import postgres from "postgres";
import * as s from "../src/db/schema";

loadEnvConfig(process.cwd());

const url = process.env.MIGRATION_DATABASE_URL ?? process.env.DATABASE_URL;
if (!url) throw new Error("Set MIGRATION_DATABASE_URL or DATABASE_URL");

const client = postgres(url, { max: 1, prepare: false });
const db = drizzle(client, { schema: s });

// ------------------------------------------------------------------ profile
const profileData = {
  name: "Pyae Sone Phyo",
  headline: "Full-stack developer building with TypeScript, React and Node.js",
  bio: [
    "Hi, I'm Pyae Sone Phyo (Ted), a full-stack developer based in Singapore. I build web apps with JavaScript and TypeScript across the stack, mostly React on the frontend and Node.js on the backend.",
    "I spent 1.5 years at GMBF Group Cloud Solutions on an express-bus ticketing platform that handles 1,500–2,000+ bookings a day. I built partner APIs secured with HMAC signatures, integrated four payment providers, moved slow work onto Redis queues and ran the production servers. That work was in Laravel and Vue.js.",
    "I'm finishing a BSc (Hons) in Information Technology at Teesside University (MDIS Singapore) and will be available full-time from May 2027.",
  ].join("\n\n"),
  location: "Singapore",
  socialLinks: [
    { label: "GitHub", url: "https://github.com/psone-phyo" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/pyae-sone-phyo-0081b0322/" },
    { label: "Email", url: "mailto:psone9921@gmail.com" },
  ],
};

// ------------------------------------------------------------------- skills
// The About page groups by category and sorts category names A–Z.
const skillData: [string, string[]][] = [
  ["Languages", ["JavaScript", "TypeScript", "SQL", "HTML & CSS", "PHP", "Python"]],
  ["Frontend", ["React", "Next.js", "Vue.js", "Tailwind CSS", "Vite", "Inertia.js"]],
  ["Backend", ["Node.js", "Express", "REST APIs", "WebSockets (Socket.IO)", "JWT auth", "Laravel", "FastAPI"]],
  ["Databases", ["PostgreSQL", "MySQL", "MongoDB", "Redis", "Supabase", "Drizzle ORM", "Mongoose"]],
  ["Cloud & DevOps", ["Docker", "GitHub Actions", "Linux (Ubuntu)", "Nginx", "DigitalOcean", "Cloudflare", "Git"]],
  ["AI", ["RAG", "ChromaDB", "AI coding tools"]],
  ["Testing", ["Vitest", "Supertest", "Postman"]],
];

// --------------------------------------------------------------- experience
const experienceData = [
  {
    company: "GMBF Group Cloud Solutions",
    role: "Full-Stack Developer",
    startDate: "2025-02-01",
    endDate: "2026-08-31",
    isCurrent: false,
    sortOrder: 0,
    description: [
      "Express-bus ticketing platform, team of 8 developers.",
      "• Built and maintained backend services for a platform handling 1,500–2,000+ bookings a day across 80+ daily bus departures.",
      "• Designed versioned reseller REST APIs for third-party ticket sellers, with HMAC signature verification, rate limiting and full request/response logging.",
      "• Integrated 4 regional payment providers (KBZPay, AYA Pay, UAB Pay, A+ Wallet) end to end, and packaged two of them as open-source Laravel packages.",
      "• Built the customer-facing booking mini-app in Vue.js and Tailwind CSS with multi-language support.",
      "• Moved notifications and ticket dispatch onto Redis queues and background workers.",
      "• Ran production servers on DigitalOcean: Ubuntu, Nginx/Apache, PM2 and Cloudflare WAF.",
    ].join("\n"),
  },
];

// ----------------------------------------------------------------- projects
type ProjectSeed = {
  slug: string;
  title: string;
  summary: string;
  techStack: string[];
  repoUrl?: string;
  liveUrl?: string;
  featured: boolean;
  content: string;
};

const projectData: ProjectSeed[] = [
  {
    slug: "clinic-queue-system",
    title: "Clinic Queue System",
    summary:
      "Real-time queue system for a dental clinic: patients scan a QR code for a number, and a public display and receptionist dashboard update live.",
    techStack: ["TypeScript", "React", "Node.js", "Express", "MongoDB", "Redis", "Socket.IO", "Docker", "GitHub Actions"],
    repoUrl: "https://github.com/psone-phyo/queue_system",
    featured: true,
    content: `
<p>A real-time, web-based queue management system for a dental clinic, built as a client-focused digital transformation case study for my degree.</p>
<h2>What it does</h2>
<ul>
<li><strong>Patients</strong> scan a QR code and get a queue number instantly, with no account or login. Reopening the browser restores the same ticket.</li>
<li><strong>Public display</strong> shows the number being served, upcoming numbers and missed numbers, updated in real time.</li>
<li><strong>Receptionists</strong> call the next patient, skip, mark as missed and assign rooms from a dashboard.</li>
<li><strong>Managers</strong> create staff accounts and see queue statistics.</li>
</ul>
<h2>How it's built</h2>
<ul>
<li>Node.js, TypeScript and Express backend in an MVC structure, with a React frontend.</li>
<li>Socket.IO pushes queue changes to every screen at once.</li>
<li>MongoDB (Mongoose) stores queues and staff; Redis keeps the queue-number counters.</li>
<li>JWT access and refresh tokens with role-based access for staff, cookie sessions for patients, and Zod validation on every request.</li>
<li>API tests with Vitest and Supertest run in GitHub Actions CI; Docker Compose starts everything locally with one command.</li>
</ul>`,
  },
  {
    slug: "portfolio-cms",
    title: "Portfolio with built-in CMS",
    summary:
      "This site: a Next.js portfolio with an admin dashboard for editing projects, experience, skills and blog posts.",
    techStack: ["Next.js", "TypeScript", "React", "Supabase", "PostgreSQL", "Drizzle ORM", "Tailwind CSS", "Docker"],
    repoUrl: "https://github.com/psone-phyo/portfolio",
    featured: true,
    content: `
<h2>What it does</h2>
<ul>
<li>Public pages for projects, blog posts, about, resume and contact.</li>
<li>A private dashboard, limited to my GitHub account, to edit every piece of content with a rich-text editor and image uploads.</li>
<li>Contact form with spam protection, rate limiting and email notifications.</li>
<li>Privacy-friendly page-view counters, plus sitemap, RSS feed and SEO metadata.</li>
</ul>
<h2>How it's built</h2>
<ul>
<li>Next.js 16 with Cache Components: public pages are cached and tagged, and each dashboard save expires only the affected entries.</li>
<li>Supabase for PostgreSQL, authentication and file storage, with Drizzle ORM for typed queries and migrations.</li>
<li>Row Level Security on every table, and all rich text sanitised before it is stored.</li>
<li>Set up for deployment with Docker and Caddy on a VPS.</li>
</ul>`,
  },
  {
    slug: "ai-bus-booking-assistant",
    title: "AI Bus Booking Assistant",
    summary:
      "A chatbot for a bus ticketing platform: search buses in plain language, hold seats, check bookings and change travel dates.",
    techStack: ["Python", "FastAPI", "ChromaDB", "RAG", "Redis", "Laravel"],
    featured: true,
    content: `
<p><em>Freelance project for a bus ticketing platform. Not launched yet.</em></p>
<h2>What it does</h2>
<ul>
<li>Customers search for buses in plain language, hold seats in real time, check booking status and ask to change their travel date.</li>
<li>Answers FAQ and schedule questions with retrieval-augmented generation (RAG) over ChromaDB.</li>
</ul>
<h2>How it's built</h2>
<ul>
<li>A FastAPI service connected to the existing Laravel ticketing platform.</li>
<li>When a record changes in Laravel, a queue job updates only that record in the vector store, so answers stay current with no batch re-indexing or downtime.</li>
</ul>`,
  },
  {
    slug: "serverless-report-engine",
    title: "Serverless SQL-to-CSV Report Engine",
    summary:
      "A serverless function that turns one signed JSON request into a downloadable CSV report, uploaded to Cloudflare R2.",
    techStack: ["PHP 8.2", "DigitalOcean Functions", "MySQL", "Cloudflare R2"],
    repoUrl: "https://github.com/psone-phyo/serverless-reporting-fn",
    featured: false,
    content: `
<h2>Why</h2>
<p>Report requests change often: a new column, another total, a different grouping. Instead of writing a new export endpoint each time, one request describes the whole report.</p>
<h2>How it works</h2>
<ul>
<li>The request defines the SQL datasets, output columns, calculated fields, groupings and totals.</li>
<li>Results stream to CSV with unbuffered queries, so large reports use little memory.</li>
<li>The file is uploaded to Cloudflare R2, and the download link can be emailed.</li>
<li>Security first: IP allow-list, HMAC-SHA256 signature and timestamp expiry are all checked before any database connection opens.</li>
</ul>`,
  },
  {
    slug: "myanmar-payment-packages",
    title: "Laravel packages for Myanmar payment gateways",
    summary:
      "Open-source Laravel packages for AYA Pay and UAB Pay, packaged from the payment integrations I built at work.",
    techStack: ["PHP", "Laravel"],
    repoUrl: "https://github.com/psone-phyo/ayapayment",
    featured: false,
    content: `
<p>Reusable Laravel packages for the AYA Pay and UAB Pay payment gateways, so other Laravel apps can add them without rewriting the integration.</p>
<ul>
<li><a href="https://github.com/psone-phyo/ayapayment">AYA Pay package</a></li>
<li><a href="https://github.com/psone-phyo/uab-payment">UAB Pay package</a></li>
</ul>`,
  },
  {
    slug: "axion",
    title: "Axion",
    summary:
      "An admin dashboard for managing customers, subscription periods and payments for digital services.",
    techStack: ["Laravel 12", "Filament 4", "MySQL"],
    repoUrl: "https://github.com/psone-phyo/axion",
    featured: false,
    content: `
<p>A lightweight admin dashboard for running digital subscription services such as VPNs. It keeps customer records, subscription periods and payment tracking in one place.</p>`,
  },
];

async function main() {
  await db.transaction(async (tx) => {
    await tx
      .insert(s.profile)
      .values({ id: 1, ...profileData })
      .onConflictDoUpdate({
        target: s.profile.id,
        set: { ...profileData, updatedAt: new Date() },
      });

    await tx.execute(sql`truncate table skills, experiences, projects restart identity`);

    await tx.insert(s.skills).values(
      skillData.flatMap(([category, names]) =>
        names.map((name, i) => ({ name, category, sortOrder: i })),
      ),
    );

    await tx.insert(s.experiences).values(experienceData);

    await tx.insert(s.projects).values(
      projectData.map((p, i) => ({
        slug: p.slug,
        title: p.title,
        summary: p.summary,
        content: p.content.trim(),
        techStack: p.techStack,
        repoUrl: p.repoUrl ?? null,
        liveUrl: p.liveUrl ?? null,
        featured: p.featured,
        published: true,
        sortOrder: i,
      })),
    );

    // Views for the old placeholder projects point at slugs that no longer exist.
    await tx
      .delete(s.pageViews)
      .where(sql`${s.pageViews.kind} = 'project' and ${s.pageViews.key} not in ${projectData.map((p) => p.slug)}`);
  });

  const [p] = await db.select({ name: s.profile.name }).from(s.profile).where(eq(s.profile.id, 1));
  console.log(
    `Done: profile (${p?.name}), ${skillData.reduce((n, [, x]) => n + x.length, 0)} skills, ${experienceData.length} experience, ${projectData.length} projects.`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => client.end());
