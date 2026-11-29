import { NextResponse, type NextRequest } from "next/server";
import { sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { pageViews } from "@/db/schema";
import { allow, clientIp, hashIp } from "@/lib/rate-limit";

const bodySchema = z.object({
  kind: z.enum(["post", "project", "page"]),
  slug: z.string().regex(/^[a-z0-9-]{1,100}$/),
});

const BOT = /bot|crawl|spider|slurp|preview|headless|curl|wget|python|node-fetch/i;

export async function POST(request: NextRequest) {
  // Ignore robots and the admin's own browsing.
  const ua = request.headers.get("user-agent") ?? "";
  const isAdminBrowsing = request.cookies.getAll().some((c) => c.name.startsWith("sb-"));
  if (!ua || BOT.test(ua) || isAdminBrowsing) return new NextResponse(null, { status: 204 });

  // At most 60 counted views per visitor per minute.
  if (!allow(`view:${hashIp(clientIp(request.headers))}`, 60, 60_000)) {
    return new NextResponse(null, { status: 429 });
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return new NextResponse(null, { status: 400 });
  const { kind, slug } = parsed.data;

  /*
    Atomic upsert: if today's row exists, count = count + 1, done by the
    database itself. Reading the count in JS and writing count+1 back would
    lose views when two visitors arrive at the same moment.
  */
  const day = new Date().toISOString().slice(0, 10);
  await db
    .insert(pageViews)
    .values({ kind, key: slug, day, count: 1 })
    .onConflictDoUpdate({
      target: [pageViews.kind, pageViews.key, pageViews.day],
      set: { count: sql`${pageViews.count} + 1` },
    });

  return new NextResponse(null, { status: 204 });
}
