import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { Animal } from "@/components/art";
import { getUser, getWriter, reply } from "@/lib/auth";
import { starsFor } from "@/lib/badge-store";
import { FRIEND_ACTIONS, isCode, type FanCard } from "@/lib/fan-rules";
import { loadMyFan, styleOf } from "@/lib/fans";
import { badgeFor } from "@/lib/milestone-rules";
import { cleanSaved } from "@/lib/saved-rules";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ code: string }> };
type Found = { user_id: string; nickname: string; animal: Animal; color: string; wears: string; says: string; favorite: string | null; shared: number; hidden: number; i_blocked: number; blocked_me: number; asked: number | null; asked_me: number | null };

/** The card behind a code, and how it stands with the person looking. `asked` holds whether that request was accepted. */
const find = (env: CloudflareEnv, code: string, viewer: string) =>
  env.DB.prepare(
    `SELECT f.user_id, f.nickname, f.animal, f.color, f.wears, f.says, f.favorite, f.shared,
       EXISTS (SELECT 1 FROM hidden_fans WHERE user_id = f.user_id) AS hidden,
       EXISTS (SELECT 1 FROM blocks WHERE user_id = ?2 AND blocked_id = f.user_id) AS i_blocked,
       EXISTS (SELECT 1 FROM blocks WHERE user_id = f.user_id AND blocked_id = ?2) AS blocked_me,
       (SELECT accepted FROM friends WHERE asker = ?2 AND other = f.user_id) AS asked,
       (SELECT accepted FROM friends WHERE asker = f.user_id AND other = ?2) AS asked_me
     FROM fans f WHERE f.code = ?1`,
  ).bind(code, viewer).first<Found>();

// The same answer for a wrong code, a private card and a block, so nobody can tell which it was.
const missing = () => reply({ error: "This card is not here." }, 404);

export async function GET(request: Request, { params }: Props) {
  const { env } = getCloudflareContext();
  const { code } = await params;
  if (!isCode(code)) return missing();
  const viewer = (await getUser(request))?.id ?? "";
  const card = await find(env, code, viewer);
  if (!card) return missing();
  const me = card.user_id === viewer;
  if (!me && (!card.shared || card.hidden || card.i_blocked || card.blocked_me)) return missing();
  const { results } = await env.DB.prepare("SELECT list, item FROM choices WHERE user_id = ? AND list IN ('follows', 'stickers') ORDER BY created_at").bind(card.user_id).all<{ list: string; item: string }>();
  const of = (list: string) => results.filter((r) => r.list === list).map((r) => r.item);
  const { follows, stickers } = cleanSaved({ follows: of("follows"), stickers: of("stickers") });
  const stars = (await starsFor(env, [card.user_id])).get(card.user_id);
  const relation = me ? "me" : card.asked === 1 || card.asked_me === 1 ? "friends" : card.asked === 0 ? "sent" : card.asked_me === 0 ? "asked" : null;
  return reply({ nickname: card.nickname, animal: card.animal, ...styleOf(card), badge: stars === undefined ? null : badgeFor(stars), follows, stickers, relation } satisfies FanCard);
}

const MOST_WAITING = 30;

/** { action }: add (ask, or accept if they asked first), remove (also declines and takes back), block or unblock. */
export async function POST(request: Request, { params }: Props) {
  const { env } = getCloudflareContext();
  const user = await getWriter(request, env);
  if (user instanceof Response) return user;
  const { code } = await params;
  const body = (await request.json().catch(() => null)) as { action?: unknown } | null;
  const action = FRIEND_ACTIONS.find((a) => a === body?.action);
  if (!action) return reply({ error: "That could not be saved." }, 400);
  if (action === "unblock") {
    // By the code the block was made with: the card may have a new one, and nobody learns it here.
    await env.DB.prepare("DELETE FROM blocks WHERE user_id = ? AND code = ?").bind(user.id, code).run();
    return reply(await loadMyFan(env, user.id));
  }
  const them = isCode(code) ? await find(env, code, user.id) : null;
  if (!them || them.user_id === user.id) return missing();

  const unfriend = env.DB.prepare("DELETE FROM friends WHERE (asker = ?1 AND other = ?2) OR (asker = ?2 AND other = ?1)").bind(user.id, them.user_id);
  if (action === "remove") await unfriend.run();
  else if (them.i_blocked || them.blocked_me) return missing();
  else if (action === "block") {
    // Only someone whose card you can open, or who asked you or was asked. Anything else would show what is on a private card.
    if ((!them.shared || them.hidden) && them.asked === null && them.asked_me === null) return missing();
    // The list keeps only a name they can see already. Having asked is not enough: that card may be private by now.
    const seen = !them.hidden && (them.shared === 1 || them.asked === 1 || them.asked_me !== null);
    await env.DB.batch([
      env.DB.prepare("INSERT INTO blocks (user_id, blocked_id, code, nickname, animal) VALUES (?, ?, ?, ?, ?) ON CONFLICT DO NOTHING").bind(user.id, them.user_id, code, seen ? them.nickname : null, them.animal),
      unfriend,
    ]);
  }
  else if (them.asked_me !== null) await env.DB.prepare("UPDATE friends SET accepted = 1 WHERE asker = ? AND other = ?").bind(them.user_id, user.id).run();
  else if (them.asked === null) {
    if (!them.shared || them.hidden) return missing();
    const own = await env.DB.prepare("SELECT (SELECT COUNT(*) FROM friends WHERE asker = ?1 AND accepted = 0) AS waiting FROM fans WHERE user_id = ?1").bind(user.id).first<{ waiting: number }>();
    if (!own) return reply({ error: "Make your own card first." }, 409);
    if (own.waiting >= MOST_WAITING) return reply({ error: "Too many requests are waiting." }, 429);
    await env.DB.prepare("INSERT INTO friends (asker, other) VALUES (?, ?) ON CONFLICT DO NOTHING").bind(user.id, them.user_id).run();
  }
  return reply(await loadMyFan(env, user.id));
}
