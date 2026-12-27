import type { Adoptions, Keepers, Wish } from "./adopt-rules";
import { starsFor } from "./badge-store";
import { badgeFor } from "./milestone-rules";

// Server side of "Adopt a group".
export async function adoptionsOf(env: CloudflareEnv, userId: string): Promise<Adoptions> {
  const { results } = await env.DB.prepare("SELECT group_id, credit, yes FROM keepers WHERE user_id = ? ORDER BY since, group_id").bind(userId).all<{ group_id: string; credit: number; yes: number }>();
  return { list: results.map((r) => ({ group: r.group_id, yes: r.yes === 1 })), credit: results.some((r) => r.credit === 1) };
}

/** Saves the groups someone wants. Those they have already keep the owner's yes, new ones wait for it, and the others go. */
export function adopt(env: CloudflareEnv, userId: string, wish: Wish) {
  const list = JSON.stringify(wish.groups);
  return [
    env.DB.prepare("DELETE FROM keepers WHERE user_id = ?1 AND group_id NOT IN (SELECT value FROM json_each(?2))").bind(userId, list),
    env.DB.prepare("INSERT INTO keepers (user_id, group_id, credit) SELECT ?1, value, ?3 FROM json_each(?2) WHERE true ON CONFLICT (user_id, group_id) DO UPDATE SET credit = excluded.credit").bind(userId, list, wish.credit ? 1 : 0),
  ];
}

const ON_TEAM = "user_id IN (SELECT user_id FROM helpers WHERE role = 'contributor')";
/** The owner's yes to one group. Only for contributors on the team. */
export const sayYes = (env: CloudflareEnv, userId: string, group: string) =>
  env.DB.prepare(`UPDATE keepers SET yes = 1, since = unixepoch() WHERE user_id = ? AND group_id = ? AND yes = 0 AND ${ON_TEAM}`).bind(userId, group);
/** Someone new on the team who asked for one group gets it at once. With more, the owner says yes to each. */
export const sayYesToOnly = (env: CloudflareEnv, userId: string) =>
  env.DB.prepare(`UPDATE keepers SET yes = 1, since = unixepoch() WHERE user_id = ?1 AND ${ON_TEAM} AND (SELECT COUNT(*) FROM keepers WHERE user_id = ?1) = 1`).bind(userId);

export async function keepers(env: CloudflareEnv): Promise<Keepers> {
  const { results } = await env.DB.prepare(
    `SELECT k.user_id, k.group_id, f.nickname, f.animal FROM keepers k
     LEFT JOIN fans f ON f.user_id = k.user_id AND k.credit = 1 AND f.user_id NOT IN (SELECT user_id FROM hidden_fans) WHERE k.yes = 1 ORDER BY k.since, k.user_id`,
  ).all<{ user_id: string; group_id: string; nickname: string | null; animal: string | null }>();
  const stars = await starsFor(env, [...new Set(results.filter((r) => r.nickname).map((r) => r.user_id))]);
  const all: Keepers = {};
  for (const r of results) (all[r.group_id] ??= []).push(r.nickname && r.animal ? ({ nickname: r.nickname, animal: r.animal, badge: badgeFor(stars.get(r.user_id) ?? 0) } as Keepers[string][number]) : null);
  return all;
}
