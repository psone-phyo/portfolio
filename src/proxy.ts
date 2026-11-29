import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

/**
 * Proxy (called "middleware" before Next.js 16) runs BEFORE a request reaches
 * a page. We use it for two things on dashboard routes only:
 *   1. refresh the Supabase session cookies
 *   2. an optimistic redirect to /login when there is no session
 *
 * It is NOT our security boundary. The real check is `requireAdmin()` inside
 * every dashboard page and Server Action.
 */
export async function proxy(request: NextRequest) {
  const { response, claims } = await updateSession(request);
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/dashboard") && !claims) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  if (pathname === "/login" && claims) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  return response;
}

// Public pages never run the proxy, so they stay fully static and fast.
export const config = {
  matcher: ["/dashboard/:path*", "/login"],
};
