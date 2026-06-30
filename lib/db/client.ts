import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

// ============================================================
// Database client (Neon serverless over HTTP — perfect for
// Vercel's serverless functions).
//
// DATABASE_URL is provided by Vercel Postgres / Neon. When it
// is not set (e.g. a fresh clone with no DB yet) we expose
// `db = null` and the data layer transparently falls back to
// the bundled sample data, so the app always renders.
// ============================================================

const connectionString = process.env.DATABASE_URL;

export const isDbConfigured = Boolean(connectionString);

export const db = connectionString
  ? drizzle(neon(connectionString), { schema })
  : null;

export type Database = NonNullable<typeof db>;

export { schema };
