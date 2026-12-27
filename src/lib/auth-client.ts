import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import type { auth } from "./auth";

export const authClient = createAuthClient({
  // Same-origin: Next.js serves /api/auth, so no baseURL is needed.
  plugins: [jwtClient(), inferAdditionalFields<typeof auth>()],
});

export const { useSession } = authClient;

/**
 * Refetch the shared session atom DB-fresh so every mounted useSession()
 * updates immediately. Needed after server-action sign-in/up and after
 * Express-side profile updates: those bypass the client's own fetch
 * pipeline, so the atom never learns about them on its own (a standalone
 * authClient.getSession() call does not update the atom either, and the
 * default fetch can serve the stale session_data cookie snapshot).
 */
export async function refreshSession() {
  // Refetch the shared session atom with the cookie cache disabled, so the
  // atom's own /get-session request reads the user fresh from MongoDB
  // (current image/role/seller status) instead of the session_data cookie
  // snapshot taken at sign-in. This also resets the atom's freshness/dedupe
  // window, so a pre-login `null` result cannot shadow the new session.
  try {
    const sessionAtom = (
      authClient.$store as unknown as {
        atoms: {
          session: {
            get: () => {
              refetch: (params?: {
                query?: Record<string, unknown>;
              }) => Promise<void>;
            };
          };
        };
      }
    ).atoms.session;
    await sessionAtom.get().refetch({ query: { disableCookieCache: true } });
    return;
  } catch {
    // Fall through to the signal-based invalidation below.
  }
  try {
    authClient.$store.notify("$sessionSignal");
  } catch {
    // $store unavailable (SSR).
  }
}
