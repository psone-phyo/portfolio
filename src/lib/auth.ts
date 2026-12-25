import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

/**
 * Data Access Layer for authentication. EVERY dashboard page and EVERY Server
 * Action must call `requireAdmin()` (or `getAdmin()`) first. Hiding a button
 * in the UI protects nothing; anyone can call a Server Action endpoint directly.
 */

/**
 * Is this Supabase user the site owner?
 * We compare the numeric GitHub id from `identities`. We deliberately do NOT
 * use `user_metadata`, because signed-in users can edit their own metadata.
 * Identities are written by Supabase Auth and cannot be forged by the client.
 */
export function isAdminUser(user: User): boolean {
  const adminId = process.env.ADMIN_GITHUB_ID;
  if (!adminId) return false; // fail closed: no allowlist configured, nobody gets in

  const github = user.identities?.find((i) => i.provider === "github");
  const githubId = github?.identity_data?.provider_id ?? github?.identity_data?.sub;
  return String(githubId ?? "") === adminId;
}

/** Returns the admin user, or null. Memoized for the duration of one request. */
export const getAdmin = cache(async (): Promise<User | null> => {
  // Supabase compares the session's expiry with the current time. Next.js only
  // allows reading the clock at request time, so wait for a real request first.
  await connection();
  const supabase = await createClient();
  // getUser() asks Supabase's server to validate the token every time.
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user || !isAdminUser(data.user)) return null;
  return data.user;
});

/** Use at the top of dashboard pages and Server Actions. */
export async function requireAdmin(): Promise<User> {
  const admin = await getAdmin();
  if (!admin) redirect("/login");
  return admin;
}
