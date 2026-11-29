import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error(
    "DATABASE_URL is not set. Copy .env.example to .env.local and fill it in.",
  );
}

/*
  Reuse one connection pool. In dev, Next.js hot-reloads modules, which would
  create a new pool on every save and quickly exhaust the database's
  connection limit. Stashing the client on `globalThis` survives reloads.

  `prepare: false` is required when connecting through Supabase's transaction
  pooler (port 6543), which does not support prepared statements.
*/
const globalForDb = globalThis as unknown as {
  pgClient?: ReturnType<typeof postgres>;
};

const client =
  globalForDb.pgClient ?? postgres(url, { prepare: false, max: 10 });

if (process.env.NODE_ENV !== "production") globalForDb.pgClient = client;

export const db = drizzle(client, { schema });
export * as tables from "./schema";
