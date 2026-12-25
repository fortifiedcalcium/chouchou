import type { BetterAuthOptions } from "better-auth";

type Settings = { database: BetterAuthOptions["database"]; siteUrl: string; secret: string; google: { clientId: string; clientSecret: string } };

/** Google sign-in only. We keep a name and email, and drop everything else Google and the browser send. */
export function authOptions({ database, siteUrl, secret, google }: Settings) {
  return {
    database,
    baseURL: siteUrl,
    secret,
    telemetry: { enabled: false },
    socialProviders: { google: { ...google, prompt: "select_account" } },
    session: { expiresIn: 60 * 60 * 24 * 60, updateAge: 60 * 60 * 24 * 7 },
    onAPIError: { errorURL: `${siteUrl}/account` },
    advanced: { ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] } },
    databaseHooks: {
      user: { create: { before: async (user) => ({ data: { ...user, image: null } }) } },
      session: { create: { before: async (session) => ({ data: { ...session, ipAddress: null, userAgent: null } }) } },
      account: {
        create: { before: async (account) => ({ data: { ...account, ...noTokens } }) },
        update: { before: async (account) => ({ data: { ...account, ...noTokens } }) },
      },
    },
  } satisfies BetterAuthOptions;
}

// The app never calls Google on someone's behalf, so there is no reason to store the tokens.
const noTokens = { accessToken: null, refreshToken: null, idToken: null };
