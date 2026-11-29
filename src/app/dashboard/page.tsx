import Link from "next/link";
import { count, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { messages, pageViews, posts, projects, skills } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/dash/form-bits-server";

export default async function DashboardHome() {
  const admin = await requireAdmin();

  const [[p], [pub], [pr], [sk], [unread], [views]] = await Promise.all([
    db.select({ n: count() }).from(posts),
    db.select({ n: count() }).from(posts).where(eq(posts.published, true)),
    db.select({ n: count() }).from(projects),
    db.select({ n: count() }).from(skills),
    db.select({ n: count() }).from(messages).where(eq(messages.isRead, false)),
    db
      .select({ n: sql<number>`coalesce(sum(${pageViews.count}), 0)::int` })
      .from(pageViews)
      .where(sql`${pageViews.day} >= current_date - 6`),
  ]);

  const name = (admin.user_metadata?.user_name as string | undefined) ?? "there";
  const stats = [
    { label: "Posts", value: `${pub.n} / ${p.n}`, hint: "published / total", href: "/dashboard/posts" },
    { label: "Projects", value: pr.n, href: "/dashboard/projects" },
    { label: "Skills", value: sk.n, href: "/dashboard/skills" },
    { label: "Unread messages", value: unread.n, href: "/dashboard/messages" },
    { label: "Views (7 days)", value: views.n, href: "/dashboard/analytics" },
  ];

  return (
    <>
      <PageHeader title={`Hello, ${name}`} description="Everything on the public site is managed from here." />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((s) => (
          <li key={s.label}>
            <Link href={s.href} className="block h-full">
              <Card className="h-full transition-colors hover:border-accent/60">
                <p className="font-mono text-xs text-muted">{s.label}</p>
                <p className="mt-1 text-3xl font-semibold">{s.value}</p>
                {s.hint ? <p className="mt-1 text-xs text-muted">{s.hint}</p> : null}
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
