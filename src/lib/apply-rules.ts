import type { Adoption } from "./adopt-rules";
import { LANGS, type Lang } from "./i18n/lang";

// Shared by the browser and the server.
/** Set to false to stop taking applications. The page then says so, and people can still take theirs back. */
export const APPLICATIONS_OPEN = true;

export const ROLES = ["moderator", "contributor"] as const;
export const HELPS = ["photos", "facts", "translating", "mistakes"] as const;
export const MARKS = ["new", "yes", "no"] as const;
export const WHY = { min: 20, max: 500 };

export type Application = { role: (typeof ROLES)[number]; /** What a contributor offers. Empty for moderators. */ helps: (typeof HELPS)[number][]; languages: Lang[]; why: string };
/** The groups they look after, or asked for. */
type Theirs = { adoptions: Adoption[] };

/** What the owner sees. The nickname is null without a fan card. */
export type Applicant = Application & { id: string; email: string; nickname: string | null; mark: (typeof MARKS)[number]; sentAt: number } & Theirs;
/** Someone the owner added to the team. */
export type Helper = { id: string; email: string; nickname: string | null; role: (typeof ROLES)[number]; since: number; /** Milestones reached. Only contributors have them. */ stars?: number } & Theirs;

const pick = <T extends string>(list: readonly T[], x: unknown) => (Array.isArray(x) ? list.filter((i) => x.includes(i)) : []);

/** Returns a checked application, or null if something is missing. */
export function cleanApplication(x: unknown): Application | null {
  const o = (typeof x === "object" && x !== null ? x : {}) as Record<string, unknown>;
  const role = ROLES.find((r) => r === o.role);
  const helps = role === "contributor" ? pick(HELPS, o.helps) : [];
  const languages = pick(LANGS, o.languages);
  const why = typeof o.why === "string" ? o.why.normalize("NFC").replace(/\r\n?/g, "\n").trim() : "";
  if (!role || !languages.length || (role === "contributor" && !helps.length) || why.length < WHY.min || why.length > WHY.max) return null;
  return { role, helps, languages, why };
}

/** What happened to the welcome email that was just sent. */
export type Mailed = { to: string; sent: boolean };
