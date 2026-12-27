import type { Animal } from "@/components/art";
import { starsFor } from "./badge-store";
import { badgeFor, type Badge } from "./milestone-rules";

// Server side of the thanks at the end of a page.
export type Thanked = { nickname: string; animal: Animal; badge: Badge };

/** Notes that someone helped with a page. Nothing happens for the owner, or for work about the rest of the site. */
export const helped = (env: CloudflareEnv, userId: string | null, about: string) =>
  env.DB.prepare("INSERT OR IGNORE INTO page_helps (about, user_id) SELECT ?1, ?2 WHERE ?2 IS NOT NULL AND ?1 <> 'site'").bind(about, userId);

/** Contributors who helped with this page and want to be named. Whoever looks after the group is named above already. */
export async function thanked(env: CloudflareEnv, about: string): Promise<Thanked[]> {
  const { results } = await env.DB.prepare(
    `SELECT p.user_id, f.nickname, f.animal FROM page_helps p
     JOIN helpers h ON h.user_id = p.user_id AND h.role = 'contributor' AND h.credit = 1
     JOIN fans f ON f.user_id = p.user_id
     WHERE p.about = ?1 AND p.user_id NOT IN (SELECT user_id FROM hidden_fans)
       AND NOT EXISTS (SELECT 1 FROM keepers k WHERE k.user_id = p.user_id AND k.group_id = ?1 AND k.yes = 1 AND k.credit = 1)
     ORDER BY h.since LIMIT 20`,
  ).bind(about).all<{ user_id: string; nickname: string; animal: Animal }>();
  const stars = await starsFor(env, results.map((r) => r.user_id));
  return results.map(({ user_id, nickname, animal }) => ({ nickname, animal, badge: badgeFor(stars.get(user_id) ?? 0) }));
}
