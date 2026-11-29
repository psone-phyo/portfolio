import "server-only";
import { createClient } from "@supabase/supabase-js";
import { requireEnv } from "@/lib/env";

/**
 * Privileged Supabase client using the SECRET key. It bypasses all security
 * rules, so it must only be used on the server, and only AFTER the caller has
 * been verified as the admin (see `requireAdmin` in lib/auth.ts).
 * Used for Storage uploads.
 */
export function createAdminClient() {
  return createClient(
    requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
    requireEnv("SUPABASE_SECRET_KEY"),
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
