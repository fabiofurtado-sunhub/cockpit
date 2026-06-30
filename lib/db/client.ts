import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

// ============================================================
// Database client (Postgres via postgres.js).
//
// Works with Vercel Postgres, Neon, Supabase, or any standard
// Postgres. The connection string is read from the first env var
// that is set, covering the names each provider injects:
//   - DATABASE_URL            (generic / manual)
//   - POSTGRES_URL            (Vercel + Supabase, pooled)
//   - POSTGRES_PRISMA_URL     (Vercel + Supabase, pooled)
//
// On Vercel/Supabase the pooled URL goes through PgBouncer in
// transaction mode, which doesn't support prepared statements —
// hence `prepare: false`. `max: 1` keeps each serverless
// invocation to a single connection.
//
// When no URL is set the app falls back to the bundled sample
// data, so it always renders.
// ============================================================

const connectionString =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_URL ||
  process.env.POSTGRES_PRISMA_URL;

export const isDbConfigured = Boolean(connectionString);

const client = connectionString
  ? postgres(connectionString, { prepare: false, max: 1 })
  : null;

export const db = client ? drizzle(client, { schema }) : null;

export type Database = NonNullable<typeof db>;

export { schema };
