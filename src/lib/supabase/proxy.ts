import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Runs inside proxy.ts. Supabase access tokens are short-lived; this refreshes
 * them and writes the new cookies onto BOTH the request (so the page being
 * rendered sees them) and the response (so the browser stores them).
 *
 * `getClaims()` verifies the token's signature locally, which is fast. It is
 * good enough for an "is there a session at all?" check. Real authorization
 * happens in `requireAdmin()` using `getUser()`, which asks Supabase's server.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          // Cache-Control: no-store, so a CDN never serves one session to another user.
          Object.entries(headers).forEach(([key, value]) =>
            response.headers.set(key, value),
          );
        },
      },
    },
  );

  const { data } = await supabase.auth.getClaims();
  return { response, claims: data?.claims ?? null };
}
