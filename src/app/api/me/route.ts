import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getUser, getWriter, loginIsOn, reply } from "@/lib/auth";
import { starsFor } from "@/lib/badge-store";
import { badgeFor } from "@/lib/milestone-rules";
import { deleteWaiting } from "@/lib/photo-store";
import { cleanChange, cleanSaved, LISTS, type Change, type Me, type Saved } from "@/lib/saved-rules";

export const dynamic = "force-dynamic";

async function load(env: CloudflareEnv, userId: string): Promise<Saved> {
  const [choices, votes] = await env.DB.batch<{ list: string; item: string }>([
    env.DB.prepare("SELECT list, item FROM choices WHERE user_id = ? ORDER BY created_at").bind(userId),
    env.DB.prepare("SELECT group_slug AS list, member_id AS item FROM votes WHERE user_id = ?").bind(userId),
  ]);
  const of = (name: string) => choices.results.filter((r) => r.list === name).map((r) => r.item);
  return cleanSaved({ follows: of("follows"), stickers: of("stickers"), reminders: of("reminders"), votes: Object.fromEntries(votes.results.map((r) => [r.list, r.item])) });
}

function statements(env: CloudflareEnv, userId: string, change: Change) {
  if ("merge" in change) {
    const { merge } = change;
    // One statement per list: the free plan allows 50 database queries per request.
    return [
      ...LISTS.map((list) =>
        env.DB.prepare("INSERT INTO choices (user_id, list, item) SELECT ?, ?, value FROM json_each(?) WHERE true ON CONFLICT DO NOTHING").bind(userId, list, JSON.stringify(merge[list])),
      ),
      // A vote already on the account wins over one made before signing in.
      env.DB.prepare("INSERT INTO votes (user_id, group_slug, member_id) SELECT ?, key, value FROM json_each(?) WHERE true ON CONFLICT DO NOTHING").bind(userId, JSON.stringify(merge.votes)),
    ];
  }
  if ("vote" in change) {
    return [
      change.vote
        ? env.DB.prepare("INSERT INTO votes (user_id, group_slug, member_id) VALUES (?, ?, ?) ON CONFLICT DO UPDATE SET member_id = excluded.member_id").bind(userId, change.group, change.vote)
        : env.DB.prepare("DELETE FROM votes WHERE user_id = ? AND group_slug = ?").bind(userId, change.group),
    ];
  }
  return [env.DB.prepare(change.on ? "INSERT INTO choices (user_id, list, item) VALUES (?, ?, ?) ON CONFLICT DO NOTHING" : "DELETE FROM choices WHERE user_id = ? AND list = ? AND item = ?").bind(userId, change.list, change.item)];
}

/** Who is signed in, and what they saved. */
export async function GET(request: Request) {
  const { env } = getCloudflareContext();
  const user = await getUser(request);
  if (!user) return reply({ login: loginIsOn(env), user: null, saved: null, asks: 0, face: null, team: null, badge: null } satisfies Me);
  const [saved, fan] = await Promise.all([
    load(env, user.id),
    env.DB.prepare(
      `SELECT (SELECT COUNT(*) FROM friends WHERE other = ?1 AND accepted = 0) AS asks,
         (SELECT json_object('animal', animal, 'color', color, 'wears', wears) FROM fans WHERE user_id = ?1) AS face,
         (SELECT role FROM helpers WHERE user_id = ?1) AS team`,
    ).bind(user.id).first<{ asks: number; face: string | null; team: Me["team"] }>(),
  ]);
  const stars = fan?.team === "contributor" ? (await starsFor(env, [user.id])).get(user.id) : undefined;
  return reply({ login: loginIsOn(env), user: { name: user.name, email: user.email }, saved, asks: fan?.asks ?? 0, face: fan?.face ? JSON.parse(fan.face) : null, team: fan?.team ?? null, badge: stars === undefined ? null : badgeFor(stars) } satisfies Me);
}

export async function POST(request: Request) {
  const { env } = getCloudflareContext();
  const user = await getWriter(request, env);
  if (user instanceof Response) return user;
  const change = cleanChange(await request.json().catch(() => null));
  if (!change) return reply({ error: "That could not be saved." }, 400);
  await env.DB.batch(statements(env, user.id, change));
  return reply(await load(env, user.id));
}

/** Deletes the account. Its sessions, choices, votes, cheers, fan card, friends, application, suggestions and page drafts go with it. */
export async function DELETE(request: Request) {
  const { env } = getCloudflareContext();
  const user = await getWriter(request, env);
  if (user instanceof Response) return user;
  const { results } = await env.DB.prepare("SELECT id FROM suggestions WHERE user_id = ?1 AND kind = 'photo' AND state = 'waiting' UNION ALL SELECT id FROM page_photos WHERE user_id = ?1").bind(user.id).all<{ id: string }>();
  await deleteWaiting(env, results.map((r) => r.id));
  await env.DB.prepare(`DELETE FROM "user" WHERE id = ?`).bind(user.id).run();
  return reply({ deleted: true });
}
