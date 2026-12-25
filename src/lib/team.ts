import type { NameRow, Role } from "./team-rules";

// Server side of the team page.
/** What this person may do, or null. Ask it on every request: the owner can take a role away at any time. */
export const roleOf = async (env: CloudflareEnv, userId: string) => (await env.DB.prepare("SELECT role FROM helpers WHERE user_id = ?").bind(userId).first<{ role: Role }>())?.role ?? null;

/** Nicknames, newest first. No real names, emails or card codes. */
export async function loadNames(env: CloudflareEnv): Promise<NameRow[]> {
  const { results } = await env.DB.prepare(
    `SELECT f.user_id AS id, f.nickname, f.animal, h.user_id IS NOT NULL AS hidden, h.user_id IS NOT NULL AND h.by_user IS NULL AS locked
     FROM fans f LEFT JOIN hidden_fans h ON h.user_id = f.user_id ORDER BY f.named_at DESC LIMIT 500`,
  ).all<Omit<NameRow, "hidden" | "locked"> & { hidden: number; locked: number }>();
  return results.map((r) => ({ ...r, hidden: r.hidden === 1, locked: r.locked === 1 }));
}
