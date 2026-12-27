import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { ObjectId } from "mongodb";
import { databaseName, getMongoClient } from "./mongo";

const client = getMongoClient();
const db = client.db(databaseName());

const githubClientId = process.env.GITHUB_CLIENT_ID;
const githubClientSecret = process.env.GITHUB_CLIENT_SECRET;
const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

// Fields that must never be changed through Better Auth's public update-user
// endpoint (role is assigned on signup by the create hook; seller approval
// and blocked status are managed by Express/MongoDB only).
const PROTECTED_USER_FIELDS = [
  "role",
  "sellerStatus",
  "isBlocked",
  "isBanned",
] as const;

function assertPasswordComplexity(password: unknown) {
  if (typeof password !== "string") return;
  if (password.length < 6) {
    throw new APIError("BAD_REQUEST", {
      message: "Password must be at least 6 characters long.",
    });
  }
  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
    throw new APIError("BAD_REQUEST", {
      message:
        "Password must contain at least one uppercase and one lowercase letter.",
    });
  }
}

async function findUserById(userId: string) {
  const filter = ObjectId.isValid(userId)
    ? { $or: [{ _id: new ObjectId(userId) }, { _id: userId }] }
    : { _id: userId };
  return db.collection("user").findOne(filter as never);
}

// B-11: trusted origins are derived from the configured canonical origins
// only (BETTER_AUTH_URL + CLIENT_URL env) plus local dev — no wildcards.
// This lets auth POSTs succeed from the configured app origin while still
// rejecting arbitrary origins, and keeps this list in sync with the CORS
// allow-list on the Express server (same env names).
function trustedOriginsFromEnv(): string[] {
  const origins = new Set<string>(["http://localhost:3000"]);
  for (const raw of [process.env.BETTER_AUTH_URL, process.env.CLIENT_URL]) {
    if (!raw) continue;
    try {
      origins.add(new URL(raw).origin);
    } catch {
      // ignore malformed env values
    }
  }
  return [...origins];
}

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  trustedOrigins: trustedOriginsFromEnv(),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    maxPasswordLength: 128,
  },

  socialProviders: {
    ...(githubClientId && githubClientSecret
      ? {
          github: {
            clientId: githubClientId,
            clientSecret: githubClientSecret,
            overrideUserInfoOnSignIn: true,
          },
        }
      : {}),
    ...(googleClientId && googleClientSecret
      ? {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
            overrideUserInfoOnSignIn: true,
            mapProfileToUser: (profile) => ({
              image: profile.picture, // Google `picture` claim -> user.image
            }),
          },
        }
      : {}),
  },

  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: true,
      },
      businessName: {
        type: "string",
        required: false,
        input: true,
      },
      businessDescription: {
        type: "string",
        required: false,
        input: true,
      },
      sellerStatus: {
        type: "string",
        required: false,
        input: false, // only set by the create hook / admin approval (Express)
      },
      phone: {
        type: "string",
        required: false,
        input: true,
      },
      address: {
        type: "string",
        required: false,
        input: true,
      },
      // B-18: saved listing ids live on the user document (managed by the
      // Express wishlist endpoints); exposing the field read-only lets the
      // session carry the actual saved state to wishlist hearts.
      wishlist: {
        type: "string[]",
        required: false,
        input: false,
      },
      isBlocked: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      isBanned: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      const body = (ctx.body || {}) as Record<string, unknown>;
      if (ctx.path === "/sign-up/email") {
        assertPasswordComplexity(body.password);
      } else if (
        ctx.path === "/change-password" ||
        ctx.path === "/reset-password" ||
        ctx.path === "/set-password"
      ) {
        assertPasswordComplexity(body.newPassword);
      }
    }),
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Public signup may only ever create buyers ("user") or sellers.
          // Sellers start as "pending" and must be approved by an admin
          // (see Express sellerApplications routes). Admins are promoted
          // manually in MongoDB.
          const isSeller = user.role === "seller" || user.role === "vendor";
          const role = isSeller ? "seller" : "user";
          return {
            data: {
              ...user,
              role,
              sellerStatus: isSeller ? "pending" : undefined,
              isBlocked: false,
              isBanned: false,
            },
          };
        },
      },
      update: {
        before: async (user) => {
          const attempted = PROTECTED_USER_FIELDS.filter(
            (field) => field in user,
          );
          if (attempted.length) {
            throw new APIError("FORBIDDEN", {
              message:
                "Role, seller status, and account status cannot be changed from your profile.",
            });
          }
        },
      },
    },
    session: {
      create: {
        before: async (session) => {
          const user = await findUserById(String(session.userId));
          if (user?.isBlocked || user?.isBanned) {
            throw new APIError("FORBIDDEN", {
              message: "Your account has been blocked. Please contact support.",
            });
          }
        },
      },
    },
  },

  // jwt() exposes /api/auth/token + /api/auth/jwks (keys in shared Mongo `jwks`
  // collection) so Express can verify Bearer JWTs with jose. nextCookies() must stay last.
  plugins: [jwt(), nextCookies()],
  // No cookie cache: get-session always reads the user fresh from MongoDB.
  // The previous 7-day JWT cookie snapshot served stale role/image/blocked
  // state (e.g. a profile image updated via Express never reached the
  // Navbar/Avatar, and role changes lagged), while the proxy already
  // bypassed the cache with disableCookieCache on every navigation.
});
