/**
 * Read a required environment variable or fail loudly with a clear message.
 * Failing early beats a confusing "cannot read properties of undefined" later.
 */
export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing environment variable ${name}. See .env.example and fill in .env.local.`,
    );
  }
  return value;
}

/** Public site origin, without a trailing slash. */
export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(
    /\/$/,
    "",
  );
}
