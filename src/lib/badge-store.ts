import { starsOf, type Credit } from "./milestone-rules";

// Server side of the badges.
/** How many stars each of these contributors has. Someone who is not on the team as a contributor is left out. Never send the ids to a browser. */
export async function starsFor(env: CloudflareEnv, userIds: string[]): Promise<Map<string, number>> {
  if (!userIds.length) return new Map();
  const ids = JSON.stringify(userIds);
  const [people, groups, credits] = await env.DB.batch<Credit & { user_id: string; group_id: string }>([
    env.DB.prepare("SELECT user_id FROM helpers WHERE role = 'contributor' AND user_id IN (SELECT value FROM json_each(?))").bind(ids),
    env.DB.prepare("SELECT user_id, group_id FROM keepers WHERE yes = 1 AND user_id IN (SELECT value FROM json_each(?))").bind(ids),
    env.DB.prepare(
      `SELECT user_id, about, kind, item FROM page_credits WHERE user_id IN (SELECT value FROM json_each(?1))
       UNION ALL SELECT user_id, about, 'help', '' FROM page_helps WHERE user_id IN (SELECT value FROM json_each(?1))`,
    ).bind(ids),
  ]);
  const of = (rows: typeof groups, id: string) => rows.results.filter((r) => r.user_id === id);
  return new Map(people.results.map(({ user_id: id }) => [id, starsOf(of(credits, id), of(groups, id).map((g) => g.group_id))]));
}
