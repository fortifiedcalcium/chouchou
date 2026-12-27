import { betterAuth } from "better-auth";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { authOptions } from "./auth-options";

export function loginIsOn(env: CloudflareEnv) {
  return Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET && env.BETTER_AUTH_SECRET);
}

/** Null until the Google and Better Auth secrets are set. */
export function getAuth() {
  const { env } = getCloudflareContext();
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET || !env.BETTER_AUTH_SECRET) return null;
  // Made for each request, because a Worker must not share pending work between requests.
  return betterAuth(authOptions({
    database: env.DB as never,
    siteUrl: env.SITE_URL,
    secret: env.BETTER_AUTH_SECRET,
    google: { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET },
  }));
}

export const reply = (data: unknown, status = 200) => Response.json(data, { status, headers: { "Cache-Control": "private, no-store" } });

/** Every write must come from our own pages. Returns a refusal if it does not. */
export const refuseOtherSites = (request: Request, env: CloudflareEnv) => (request.headers.get("origin") !== new URL(env.SITE_URL).origin ? reply({ error: "Not allowed." }, 403) : null);

/** For every write: it must come from our own pages and from someone signed in. Returns a refusal if not. */
export async function getWriter(request: Request, env: CloudflareEnv) {
  return refuseOtherSites(request, env) ?? (await getUser(request)) ?? reply({ error: "Please sign in again." }, 401);
}

export async function getUser(request: Request) {
  // Visitors without a session cookie are the common case, and need no database lookup.
  if (!request.headers.get("cookie")?.includes("session_token")) return null;
  const session = await getAuth()?.api.getSession({ headers: request.headers });
  return session?.user ?? null;
}
