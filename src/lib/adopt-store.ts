import type { Adoption, Keepers } from "./adopt-rules";

// Server side of "Adopt a group".
export async function adoptionOf(env: CloudflareEnv, userId: string): Promise<Adoption | null> {
  const row = await env.DB.prepare("SELECT group_id, credit, yes FROM keepers WHERE user_id = ?").bind(userId).first<{ group_id: string; credit: number; yes: number }>();
  return row && { group: row.group_id, credit: row.credit === 1, yes: row.yes === 1 };
}

export const isTaken = async (env: CloudflareEnv, userId: string, group: string) =>
  Boolean(await env.DB.prepare("SELECT 1 FROM keepers WHERE group_id = ? AND yes = 1 AND user_id <> ?").bind(group, userId).first());

/** Saves the wish, or removes it. Asking for another group needs a new yes from the owner. */
export const adopt = (env: CloudflareEnv, userId: string, wish: Pick<Adoption, "group" | "credit"> | null) =>
  wish
    ? env.DB.prepare(
        `INSERT INTO keepers (user_id, group_id, credit) VALUES (?, ?, ?)
         ON CONFLICT (user_id) DO UPDATE SET yes = CASE WHEN group_id = excluded.group_id THEN yes ELSE 0 END, group_id = excluded.group_id, credit = excluded.credit`,
      ).bind(userId, wish.group, wish.credit ? 1 : 0)
    : env.DB.prepare("DELETE FROM keepers WHERE user_id = ?").bind(userId);

/** The owner's yes. Only for contributors on the team, and it does nothing when someone else has the group. */
export const sayYes = (env: CloudflareEnv, userId: string) =>
  env.DB.prepare("UPDATE OR IGNORE keepers SET yes = 1, since = unixepoch() WHERE user_id = ? AND user_id IN (SELECT user_id FROM helpers WHERE role = 'contributor')").bind(userId);

export async function keepers(env: CloudflareEnv): Promise<Keepers> {
  const { results } = await env.DB.prepare(
    `SELECT k.group_id, f.nickname, f.animal FROM keepers k
     LEFT JOIN fans f ON f.user_id = k.user_id AND k.credit = 1 AND f.user_id NOT IN (SELECT user_id FROM hidden_fans) WHERE k.yes = 1`,
  ).all<{ group_id: string; nickname: string | null; animal: string | null }>();
  return Object.fromEntries(results.map((r) => [r.group_id, r.nickname && r.animal ? { nickname: r.nickname, animal: r.animal } : null])) as Keepers;
}
