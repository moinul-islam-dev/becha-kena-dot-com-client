import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";
import { ensureMongoConnected } from "@/lib/mongo";

// Better Auth lives in Next.js. Business APIs (orders/stripe/ImgBB/admin)
// stay on the Express server and verify its JWTs via JWKS.
const handler = toNextJsHandler(auth.handler);

// Every client session/token request (/get-session, /token, sign-in/out)
// passes through here. On Vercel, freeze/thaw and cold starts can leave the
// cached MongoClient with a closed topology, which made these endpoints
// fail intermittently in production (stale signed-out Navbar, missing
// Bearer tokens) while local warm processes never reproduced it. Reopen the
// shared client first — same guarantee the proxy and Server Actions have.
async function withDb(
  request: Request,
  run: (req: Request) => Promise<Response>,
): Promise<Response> {
  await ensureMongoConnected().catch(() => undefined);
  return run(request);
}

export const GET = (request: Request) =>
  withDb(request, (req) => handler.GET(req));
export const POST = (request: Request) =>
  withDb(request, (req) => handler.POST(req));
