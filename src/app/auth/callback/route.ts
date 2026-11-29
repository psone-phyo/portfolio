import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isAdminUser } from "@/lib/auth";
import { siteUrl } from "@/lib/env";

/**
 * GitHub sends the visitor back here (via Supabase) with a one-time `code`.
 * We exchange it for a session (PKCE flow), then check the allowlist.
 */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const origin = siteUrl(); // not request.url: behind a reverse proxy it may be an internal address

  if (!code) return NextResponse.redirect(`${origin}/login?error=oauth`);

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(`${origin}/login?error=oauth`);

  const { data } = await supabase.auth.getUser();
  if (!data.user || !isAdminUser(data.user)) {
    // A valid GitHub user, but not the owner. Drop the session immediately.
    await supabase.auth.signOut();
    return NextResponse.redirect(`${origin}/login?error=forbidden`);
  }

  return NextResponse.redirect(`${origin}/dashboard`);
}
