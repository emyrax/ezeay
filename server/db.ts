import "dotenv/config";
import { neon, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "../db/schema";

const DATABASE_URL = process.env.NEON_DATABASE_URL;

export const hasDatabase = Boolean(DATABASE_URL);

export const DB_HOST = (() => {
  if (!DATABASE_URL) return "unconfigured";
  try {
    return new URL(DATABASE_URL).host;
  } catch {
    return "unknown";
  }
})();

neonConfig.fetchFunction = (
  url: Parameters<typeof fetch>[0],
  init?: Parameters<typeof fetch>[1],
) => {
  const timeoutSignal = AbortSignal.timeout(15000);
  const signal = init?.signal
    ? AbortSignal.any([init.signal, timeoutSignal])
    : timeoutSignal;
  return fetch(url, { ...init, signal });
};

function isTransientDbError(err: unknown): boolean {
  if (!err) return false;
  const message = `${(err as { message?: string })?.message ?? ""} ${
    (err as { code?: string })?.code ?? ""
  }`;
  return (
    /fetch failed/i.test(message) ||
    /ConnectTimeout|ETIMEDOUT|ECONNRESET|ECONNREFUSED|ENOTFOUND|AbortError|TimeoutError|UND_ERR_|aborted due to timeout/i.test(
      message,
    )
  );
}

async function runWithRetry<T>(run: () => Promise<T>): Promise<T> {
  let attempt = 0;
  for (;;) {
    try {
      return await run();
    } catch (err) {
      if (!isTransientDbError(err) || attempt >= 2) throw err;
      attempt++;
      await new Promise((resolve) => setTimeout(resolve, 300 * attempt));
    }
  }
}

type NeonSql = ReturnType<typeof neon>;
type DrizzleDb = ReturnType<typeof drizzle<typeof schema>>;

function createMockSql(): NeonSql {
  const emptyRows = async () => [];
  return Object.assign(emptyRows, { query: emptyRows }) as unknown as NeonSql;
}

function createMockDb(): DrizzleDb {
  const noOp = {
    findMany: async () => [],
    findFirst: async () => null,
    findUnique: async () => null,
    create: async (d?: { data?: Record<string, unknown> }) => d?.data ?? {},
    update: async (d?: { data?: Record<string, unknown> }) => d?.data ?? {},
    delete: async () => ({}),
  };
  return new Proxy(
    {},
    {
      get: (_, prop) =>
        prop === "query"
          ? new Proxy({}, { get: () => noOp })
          : () => ({
              from: () => ({
                where: () => ({
                  limit: async () => [],
                  orderBy: async () => [],
                }),
                limit: async () => [],
                orderBy: async () => [],
              }),
              values: () => ({
                returning: async () => [],
                onConflictDoNothing: async () => [],
                onConflictDoUpdate: () => ({ returning: async () => [] }),
              }),
              set: () => ({
                where: () => ({ returning: async () => [] }),
              }),
              where: () => ({ returning: async () => [] }),
            }),
    },
  ) as unknown as DrizzleDb;
}

let sql: NeonSql;
let db: DrizzleDb;

if (DATABASE_URL) {
  try {
    const rawSql = neon(DATABASE_URL);
    sql = Object.assign(
      (...args: Parameters<typeof rawSql>) => runWithRetry(() => rawSql(...args)),
      {
        query: (...args: Parameters<typeof rawSql.query>) =>
          runWithRetry(() => rawSql.query(...args)),
      },
    ) as typeof rawSql;
    db = drizzle(sql, { schema });
  } catch {
    console.warn("[AI Studio] Database not connected — using mock");
    sql = createMockSql();
    db = createMockDb();
  }
} else {
  console.warn("[AI Studio] Missing NEON_DATABASE_URL — using mock database");
  sql = createMockSql();
  db = createMockDb();
}

export { sql, db };

export type ServerDb = typeof db;
