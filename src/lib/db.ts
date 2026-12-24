import { Pool } from "@neondatabase/serverless";

const globalForNeon = globalThis as typeof globalThis & {
  mvsPool?: Pool;
};

export function getPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is required to connect to Neon Postgres.");
  }

  globalForNeon.mvsPool ??= new Pool({ connectionString, max: 5 });
  return globalForNeon.mvsPool;
}
