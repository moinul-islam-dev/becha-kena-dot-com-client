import { authClient, refreshSession } from "./auth-client";

async function mintToken(): Promise<string | undefined> {
  try {
    const { data } = await authClient.token();
    return data?.token;
  } catch {
    return undefined; // not signed in (or token endpoint unavailable)
  }
}

let inFlight: Promise<string | undefined> | null = null;

// Client Components only: mint a Better Auth JWT (via jwtClient) for Express calls.
//
// Concurrent callers (e.g. a dashboard fanning out several apiFetch calls on
// mount) share a single in-flight mint so they all observe the same token
// result instead of racing independent token requests. If the first mint
// yields nothing — the session is not synced into the client yet right
// after a Server-Action sign-in, or the first hit landed on a cold serverless
// instance — refetch the session DB-fresh and retry exactly once. No
// arbitrary delays: the retry is gated on the refreshed session.
export const getTokenFromClient = async () => {
  if (!inFlight) {
    inFlight = (async () => {
      let token = await mintToken();
      if (!token) {
        await refreshSession();
        token = await mintToken();
      }
      return token;
    })().finally(() => {
      inFlight = null;
    });
  }
  return inFlight;
};
