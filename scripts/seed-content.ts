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
      "Real-time queue system for a dental clinic: patients scan a QR code for a number, while a public display and the receptionist desk update live.",
    techStack: ["TypeScript", "React", "Node.js", "Express", "MongoDB", "Redis", "Socket.IO", "Vitest", "Docker", "GitHub Actions"],
    repoUrl: "https://github.com/psone-phyo/queue_system",
    featured: true,
    content: `
<p>A real-time, web-based queue management system for a dental clinic, built as a client-focused digital transformation case study for my degree. Patients join from their phone, a screen in the waiting room shows who is being served, and receptionists run the queue from a dashboard.</p>

<h2>Features</h2>
<h3>Patients</h3>
<ul>
<li>Scan a QR code and enter a name to get a ticket such as <code>A012</code>. No account or app needed.</li>
<li>See live status: how many people are ahead, an estimated wait time, and which room to go to once called.</li>
<li>Close the browser and come back later: the same ticket is restored from a secure cookie.</li>
</ul>
<h3>Waiting-room display</h3>
<ul>
<li>Shows the numbers being served with their rooms, the next 50 waiting numbers and recently missed numbers.</li>
<li>Shows ticket numbers only. Patient names never leave the server for the public screen.</li>
</ul>
<h3>Receptionists</h3>
<ul>
<li>Call the next patient, assign a room, check the patient in when they arrive and check them out when done.</li>
<li>Mark no-shows as missed, call a missed patient again, or remove a ticket.</li>
<li>Pause the queue when the clinic is full. The pause resets by itself the next day.</li>
<li>Add walk-in patients who don't have a phone.</li>
</ul>
<h3>Admins</h3>
<ul>
<li>Manage staff accounts and roles, rooms, and settings such as the average service time and the auto-miss timeout.</li>
<li>Today's statistics: totals by status and the average wait time.</li>
</ul>

<h2>Technical highlights</h2>
<h3>No duplicate numbers or double calls</h3>
<ul>
<li>Ticket numbers come from a Redis <code>INCR</code> counter per day. Redis runs commands one at a time, so two patients joining at the same moment never get the same number, and numbers restart at A001 each day.</li>
<li>"Call next" takes a short Redis lock (<code>SET NX</code> with expiry), so two receptionists clicking at once can't call the same patient. The lock is released with a small Lua script that only deletes it if this request still owns it.</li>
<li>Rooms are claimed with a conditional MongoDB update that only succeeds if the room is free, so one room can't hold two patients.</li>
</ul>
<h3>Real-time updates</h3>
<ul>
<li>Socket.IO with separate channels: the public display, the staff dashboard (only after the access token is verified) and a private channel for each patient's ticket.</li>
<li>Patients called but not checked in within the configured time are moved to "missed" automatically. Every update is conditional, so a patient checked in at the same moment is never marked missed.</li>
</ul>
<h3>Security</h3>
<ul>
<li>Staff passwords hashed with Argon2. Short-lived JWT access tokens plus refresh tokens that rotate on every use; refresh tokens are stored hashed in Redis so they can be revoked.</li>
<li>Patients have no login: their ticket is tied to a random token in an httpOnly cookie.</li>
<li>Role-based access for admin and receptionist, Zod validation on every request, and Helmet security headers.</li>
<li>The first admin is created from environment variables, and the default password is refused in production.</li>
</ul>
<h3>Testing and delivery</h3>
<ul>
<li>35 backend API tests (Vitest, Supertest and an in-memory MongoDB) plus frontend component tests.</li>
<li>GitHub Actions runs the backend tests on every push and pull request.</li>
<li>Docker Compose starts MongoDB, Redis, the API and the frontend (served by Nginx) with one command.</li>
</ul>

<h2>Architecture</h2>
<p>Express API in a routes → controllers → services → models structure, with MongoDB (Mongoose) for tickets, rooms, staff and settings, and Redis for counters, locks, the pause flag and refresh tokens. The React frontend is built with Vite and Tailwind CSS.</p>`,
  },
  {
    slug: "portfolio-cms",
    title: "Portfolio with built-in CMS",
    summary:
      "This site: a Next.js 16 portfolio with a private dashboard to edit everything you see, plus a blog, contact form and privacy-friendly analytics.",
    techStack: ["Next.js", "TypeScript", "React", "Supabase", "PostgreSQL", "Drizzle ORM", "Tailwind CSS", "Tiptap", "Docker"],
    repoUrl: "https://github.com/psone-phyo/portfolio",
    featured: true,
    content: `
<p>I built my own portfolio as a full product instead of a static page: every piece of content comes from a database and is edited from a private dashboard.</p>

<h2>Features</h2>
<h3>Public site</h3>
<ul>
<li>Home, About, Projects, Blog, Resume and Contact pages.</li>
<li>Blog with tags, search and scheduled publishing.</li>
<li>Sitemap, robots.txt, an RSS feed and Open Graph metadata for sharing.</li>
</ul>
<h3>Dashboard</h3>
<ul>
<li>Sign in with GitHub. Only my GitHub account, checked by its numeric user id, can open the dashboard.</li>
<li>Edit profile, skills, experience, projects and blog posts, and set the order of skills and projects.</li>
<li>A rich-text editor (Tiptap) with image upload, and resume upload as a PDF.</li>
<li>A messages inbox for the contact form.</li>
<li>Analytics: daily views per page, post and project.</li>
</ul>

<h2>Technical highlights</h2>
<h3>Fast pages that still update instantly</h3>
<ul>
<li>Uses Next.js 16 Cache Components: public data is cached and tagged by type (profile, projects, posts…).</li>
<li>Every dashboard save expires only the matching tag, so visitors get static-site speed and edits appear immediately.</li>
</ul>
<h3>Security</h3>
<ul>
<li>Every dashboard page and server action checks the admin session on the server.</li>
<li>Row Level Security is enabled on every Postgres table, so the public Supabase key can read nothing.</li>
<li>Rich text is sanitised with an allow-list before it is stored, to prevent stored XSS.</li>
<li>Uploads are checked by their real file signature (magic bytes), not the file name, with size limits of 5 MB for images and 10 MB for PDFs.</li>
<li>The contact form has a honeypot field and a rate limit, and stores visitor IPs only as hashes.</li>
</ul>
<h3>Privacy-friendly analytics</h3>
<ul>
<li>One counter row per page per day instead of one row per visit, so no personal data is stored.</li>
<li>Bots and my own visits are ignored.</li>
</ul>
<h3>Data and deployment</h3>
<ul>
<li>PostgreSQL on Supabase with Drizzle ORM for typed queries and migrations; Supabase Storage for images and files.</li>
<li>Set up for deployment with Docker and Caddy (automatic HTTPS) on a VPS, with a health-check endpoint.</li>
</ul>`,
  },
  {
    slug: "ai-bus-booking-assistant",
    title: "AI Bus Booking Assistant",
    summary:
      "A chatbot for a bus ticketing platform: search buses in plain language, hold seats, check bookings and change travel dates.",
    techStack: ["Python", "FastAPI", "ChromaDB", "RAG", "Redis", "Laravel", "Tailwind CSS"],
    featured: true,
    content: `
<p><em>Freelance project for a bus ticketing platform. Not launched yet.</em></p>
<p>Booking a bus ticket usually means filling in forms or calling support. This assistant lets customers do it in a chat instead, using the ticketing platform's real data.</p>

<h2>What customers can do</h2>
<ul>
<li>Search for buses in plain language, for example by route and date.</li>
<li>Hold seats in real time while they decide.</li>
<li>Check the status of an existing booking.</li>
<li>Ask to change their travel date.</li>
<li>Get answers to common questions and schedule enquiries.</li>
</ul>

<h2>How it's built</h2>
<ul>
<li>A Python FastAPI service that connects to the existing Laravel ticketing platform.</li>
<li>Retrieval-augmented generation (RAG): FAQs and schedules are stored in ChromaDB, and the most relevant entries are found by semantic search and used to answer.</li>
<li>Real-time sync without downtime: when a record changes in Laravel, a queue job updates only that record in the vector store, so answers stay current without re-indexing everything.</li>
</ul>`,
  },
  {
    slug: "axion",
    title: "Axion: VPN subscription management",
    summary:
      "An admin panel that sells and manages VPN subscriptions: it creates and revokes Outline VPN keys automatically, picks the least-busy server and tracks payments.",
    techStack: ["Laravel 12", "Filament 4", "PHP 8.2", "MySQL", "Outline API", "GitHub Actions"],
    repoUrl: "https://github.com/psone-phyo/axion",
    featured: false,
    content: `
<p>Axion is an admin panel for a business that sells VPN access (Outline and similar proxy services). It replaces manual work: creating access keys by hand, tracking who has paid, and remembering to switch off expired customers.</p>

<h2>Features</h2>
<ul>
<li><strong>Customers and subscriptions:</strong> create a subscription for a customer, choose a service (platform, region, duration, price) and apply a discount.</li>
<li><strong>Automatic VPN keys:</strong> creating a subscription creates an access key on an Outline server through its API. Keys can be renamed or deleted from the panel.</li>
<li><strong>Smart server choice:</strong> the system picks an active server that supports the platform in the right region, has free capacity, and has the fewest active customers.</li>
<li><strong>Extensions:</strong> extend an active subscription with a matching service; the new period starts the day after the current one ends and is recorded as a separate payment.</li>
<li><strong>Automatic expiry:</strong> a scheduled job runs every night, expires subscriptions that ended and revokes their VPN keys. Another job notifies admins at 6 pm about subscriptions ending tomorrow.</li>
<li><strong>Payment settlement ("clears"):</strong> group each admin's uncollected payments up to a date into one settlement batch, so it's clear who collected how much.</li>
<li><strong>Dashboard:</strong> revenue chart and key numbers, CSV export of subscriptions, and a log viewer.</li>
<li><strong>Roles and permissions</strong> for each admin user (Filament Shield and Spatie Permission).</li>
</ul>

<h2>Technical highlights</h2>
<ul>
<li>Business logic lives in service classes (provisioning, server selection, extension, lifecycle, settlement), not in the UI.</li>
<li>Creating a subscription, its payment record and its VPN key happens inside one database transaction, so a failure never leaves half-created data.</li>
<li>If revoking a key on a server fails, the error is saved on that record and logged, and the nightly job carries on with the rest.</li>
<li>Pushing to <code>main</code> deploys automatically to the server over SSH with GitHub Actions.</li>
</ul>`,
  },
  {
    slug: "serverless-report-engine",
    title: "Serverless SQL-to-CSV Report Engine",
    summary:
      "A serverless function that turns one signed JSON request into a multi-section CSV report, uploads it to Cloudflare R2 and can email the link.",
    techStack: ["PHP 8.2", "DigitalOcean Functions", "MySQL", "Cloudflare R2", "SMTP"],
    repoUrl: "https://github.com/psone-phyo/serverless-reporting-fn",
    featured: false,
    content: `
<h2>Why I built it</h2>
<p>Report requests change all the time: a new column, another total, a different grouping, or data from another project. Instead of writing a new export endpoint for every report, one request describes the whole report and the function does the rest.</p>

<h2>What a request can describe</h2>
<ul>
<li><strong>Datasets:</strong> SQL queries with their values passed separately as bindings (prepared statements, never string-built SQL).</li>
<li><strong>Sections:</strong> detailed tables, or group summaries that group rows and add up columns. Several sections go into one CSV file, and one dataset can feed more than one section.</li>
<li><strong>Columns:</strong> rename fields, fall back to another field when empty, map stored codes to labels, multiply, add or subtract fields, and pull nested values out of JSON or PHP-serialized data.</li>
<li><strong>Summary rows:</strong> labels, sums and row counts.</li>
<li><strong>Email:</strong> recipients, subject and an HTML body with the download link.</li>
<li><strong>Project:</strong> choose which database to read from, from an allow-list of connections.</li>
</ul>

<h2>Technical highlights</h2>
<ul>
<li><strong>Low memory on large reports:</strong> rows are read with unbuffered queries and written to the CSV as they arrive, instead of loading everything into memory.</li>
<li><strong>Security before anything else:</strong> the caller's IP must be allowed, the request must carry a valid HMAC-SHA256 signature over a timestamp and the sorted JSON body, and old timestamps are rejected. All of this is checked before a database connection is opened.</li>
<li><strong>Cloud delivery:</strong> the finished file is uploaded to Cloudflare R2 and the response returns its public URL plus row counts per dataset.</li>
<li>Deployed as a DigitalOcean Functions web action on the PHP 8.2 runtime.</li>
</ul>`,
  },
  {
    slug: "myanmar-payment-packages",
    title: "Laravel packages for Myanmar payment gateways",
    summary:
      "Open-source Laravel packages for AYA Bank (AYA Gateway and AYA Pay) and UAB Bank (TransactEase) payments, packaged from the integrations I built at work.",
    techStack: ["PHP", "Laravel", "Composer"],
    repoUrl: "https://github.com/psone-phyo/ayapayment",
    featured: false,
    content: `
<p>Each payment provider in Myanmar has its own API, signing rules and callback format. I packaged the integrations I built at work into Laravel packages, so other Laravel apps can install them with Composer and set them up with a config file and environment variables.</p>

<h2>AYA payment package</h2>
<p><a href="https://github.com/psone-phyo/ayapayment">github.com/psone-phyo/ayapayment</a></p>
<ul>
<li><strong>AYA Gateway:</strong> list available payment services, build the signed payment form (HMAC-SHA256 checksum) and look up a transaction's status.</li>
<li><strong>AYA Pay (in-app):</strong> get an access token and merchant login, send a push payment request to the customer's phone or create a QR payment, refund a payment and check its status.</li>
</ul>

<h2>UAB payment package</h2>
<p><a href="https://github.com/psone-phyo/uab-payment">github.com/psone-phyo/uab-payment</a></p>
<ul>
<li>Integrates UAB TransactEase v1.7: builds the signed payment form, logs in with a token and checks transaction status.</li>
<li>Verifies the signatures on payment callbacks and redirects using a constant-time comparison, so forged callbacks are rejected.</li>
</ul>`,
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
