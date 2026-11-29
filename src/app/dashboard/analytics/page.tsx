import type { Metadata } from "next";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/dash/form-bits-server";

export const metadata: Metadata = { title: "Analytics" };

type Day = { day: string; total: number };
type Top = { kind: string; key: string; title: string; total: number };

export default async function AnalyticsPage() {
  await requireAdmin();

  // generate_series gives us a row for EVERY one of the last 30 days, even days with zero views.
  const daily = Array.from(
    await db.execute<Day>(sql`
      select d::date::text as day, coalesce(sum(v.count), 0)::int as total
      from generate_series(current_date - 29, current_date, interval '1 day') d
      left join page_views v on v.day = d::date
      group by d order by d
    `),
  );

  const top = Array.from(
    await db.execute<Top>(sql`
      select pv.kind, pv.key,
             coalesce(p.title, pr.title, pv.key) as title,
             sum(pv.count)::int as total
      from page_views pv
      left join posts p on pv.kind = 'post' and p.slug = pv.key
      left join projects pr on pv.kind = 'project' and pr.slug = pv.key
      where pv.day >= current_date - 29
      group by pv.kind, pv.key, p.title, pr.title
      order by total desc limit 10
    `),
  );

  const sum = daily.reduce((n, d) => n + d.total, 0);
  const last7 = daily.slice(-7).reduce((n, d) => n + d.total, 0);
  const max = Math.max(1, ...daily.map((d) => d.total));

  return (
    <>
      <PageHeader title="Analytics" description="Views of posts and projects. Counters only: no IP addresses or personal data are stored. Bots and your own visits are ignored." />

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <p className="font-mono text-xs text-muted">Last 7 days</p>
          <p className="mt-1 text-3xl font-semibold">{last7}</p>
        </Card>
        <Card>
          <p className="font-mono text-xs text-muted">Last 30 days</p>
          <p className="mt-1 text-3xl font-semibold">{sum}</p>
        </Card>
      </div>

      <Card className="mt-6">
        <h2 className="mb-4 text-sm font-medium">Views per day (30 days)</h2>
        <div role="img" aria-label={`Bar chart of daily views. ${sum} views in the last 30 days.`} className="flex h-40 items-end gap-1">
          {daily.map((d) => (
            <div key={d.day} className="group relative flex-1" title={`${d.day}: ${d.total}`}>
              <div className="w-full rounded-t bg-accent/80 transition-colors group-hover:bg-accent-glow" style={{ height: `${Math.max(2, (d.total / max) * 100)}%` }} />
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-between font-mono text-xs text-muted">
          <span>{daily[0]?.day}</span>
          <span>{daily.at(-1)?.day}</span>
        </div>
      </Card>

      <Card className="mt-6">
        <h2 className="mb-3 text-sm font-medium">Top content (30 days)</h2>
        {top.length === 0 ? (
          <p className="text-sm text-muted">No views recorded yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left font-mono text-xs text-muted">
              <tr>
                <th className="pb-2 font-normal">Title</th>
                <th className="pb-2 font-normal">Type</th>
                <th className="pb-2 text-right font-normal">Views</th>
              </tr>
            </thead>
            <tbody>
              {top.map((t) => (
                <tr key={`${t.kind}:${t.key}`} className="border-t border-border">
                  <td className="py-2 pr-3">{t.title}</td>
                  <td className="py-2 pr-3 text-muted">{t.kind}</td>
                  <td className="py-2 text-right font-mono">{t.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </>
  );
}
