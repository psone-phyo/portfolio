import "server-only";
import { createHmac } from "node:crypto";

/*
  Tiny in-memory sliding-window rate limiter.

  Fine for ONE Node process (our single VPS). With several instances each
  would keep its own counts, and you'd move this to Redis or the database.
  Visitor IPs are hashed with a secret before use as a key, so raw IPs are
  never kept in memory longer than a request, and never written anywhere.
*/
const hits = new Map<string, number[]>();

export function hashIp(ip: string): string {
  const secret = process.env.IP_HASH_SECRET ?? "dev-secret";
  return createHmac("sha256", secret).update(ip).digest("hex").slice(0, 32);
}

/** Returns true if the caller is within the limit (and records the hit). */
export function allow(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);

  // Opportunistic cleanup so the Map can't grow forever.
  if (hits.size > 5000) {
    for (const [k, v] of hits) {
      if (v.every((t) => now - t >= windowMs)) hits.delete(k);
    }
  }
  return true;
}

/** Best-effort client IP behind Cloudflare / a reverse proxy. */
export function clientIp(headers: Headers): string {
  return (
    headers.get("cf-connecting-ip") ??
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}
