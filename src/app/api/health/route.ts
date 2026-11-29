import { NextResponse, type NextRequest } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { sql } from "drizzle-orm";
import { db } from "@/db";

/**
 * Keep-alive + health check. A cron job on the VPS calls this once a day:
 *   curl -fsS -H "Authorization: Bearer $CRON_SECRET" https://pyaesone-phyo.com/api/health
 * The tiny query counts as database activity, so Supabase's free tier does
 * not pause the project for inactivity. Requires a secret so strangers can't
 * use it to hammer the database.
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const given = request.headers.get("authorization")?.replace(/^Bearer /, "") ?? "";

  // Constant-time comparison avoids leaking the secret through response timing.
  const a = Buffer.from(given);
  const b = Buffer.from(secret ?? "");
  if (!secret || a.length !== b.length || !timingSafeEqual(a, b)) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  await db.execute(sql`select 1`);
  return NextResponse.json({ ok: true });
}
