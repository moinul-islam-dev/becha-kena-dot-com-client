import { MongoClient } from "mongodb";

// Single MongoClient for the whole Next.js process, shared by Better Auth's
// MongoDB adapter and any direct DB access. Cached on globalThis so dev hot
// reloads never create duplicate clients. Never closed per-request — that
// (plus duplicate clients) caused `MongoTopologyClosedError` historically.
declare global {
  var __bechakenaMongoClient: MongoClient | undefined;
}

export function mongoUri(): string {
  // Canonical frontend name: MONGO_URI (Better Auth server-side only).
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error("MONGO_URI is not configured");
  return uri;
}

export function databaseName(): string {
  // Canonical database name shared with Express: DB_NAME. Existing Better
  // Auth records live in "bechakena"; the Express side accepts MONGODB_DB
  // as an alias and refuses to start if the two ever disagree.
  return process.env.DB_NAME || "bechakena";
}

export function getMongoClient(): MongoClient {
  if (!global.__bechakenaMongoClient) {
    global.__bechakenaMongoClient = new MongoClient(mongoUri(), {
      // Serverless-tuned: smaller pool (many short-lived instances), faster
      // server-selection failure so cold-start retries fit function budgets,
      // IPv4 forced (IPv6 fallback stalls cold connects on some networks).
      maxPoolSize: 5,
      minPoolSize: 0,
      serverSelectionTimeoutMS: 5000,
      family: 4,
    });
  }
  return global.__bechakenaMongoClient;
}

declare global {
  var __bechakenaMongoConnectPromise: Promise<MongoClient> | undefined;
}

/**
 * Serverless resilience: on Vercel, a warm function's MongoClient can lose
 * its topology (freeze/thaw or a failed first connect during cold start),
 * after which every operation fails with MongoTopologyClosedError forever
 * because the cached client is never recreated. The driver nulls `topology`
 * when closed and `connect()` on the same instance reopens it, so callers
 * (auth route handler, auth Server Actions, proxy) await this first. The
 * Better Auth adapter captured this same client instance, so reopening it
 * in place also repairs the adapter — no stale references.
 */
export async function ensureMongoConnected(): Promise<MongoClient> {
  const client = getMongoClient();
  // Always await connect() (deduped): on a warm client this is ~0ms, and it
  // prevents racing a half-open topology left by a failed cold-start attempt
  // (e.g. Better Auth's import-time index creation). One immediate retry
  // covers transient cold-start/DNS failures; a second attempt on the same
  // client usually lands once DNS/TLS are warm.
  if (!global.__bechakenaMongoConnectPromise) {
    global.__bechakenaMongoConnectPromise = (async () => {
      try {
        return await client.connect();
      } catch {
        return client.connect();
      }
    })()
      .then((c) => {
        global.__bechakenaMongoConnectPromise = undefined;
        return c;
      })
      .catch((err) => {
        global.__bechakenaMongoConnectPromise = undefined;
        throw err;
      });
  }
  return global.__bechakenaMongoConnectPromise;
}
