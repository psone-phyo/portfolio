import { defineConfig } from "drizzle-kit";
import { loadEnvConfig } from "@next/env";

// Load .env.local the same way Next.js does, so `drizzle-kit` sees our secrets.
loadEnvConfig(process.cwd());

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle", // generated SQL migrations (commit these)
  dialect: "postgresql",
  dbCredentials: {
    // Migrations need a session-capable connection (direct or session pooler),
    // not the transaction pooler the app uses.
    url: process.env.MIGRATION_DATABASE_URL ?? process.env.DATABASE_URL!,
  },
});
