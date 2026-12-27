import type { Animal } from "@/components/art";
import { cleanStyle, PLAIN, type FanFace, type MyFan } from "./fan-rules";

// Database reads for fan cards. Never select a name or email here: other fans must not see them.
type Row = { code: string; nickname: string; animal: Animal; color: string; wears: string; says: string; favorite: string | null; shared: number; hidden: number };

const FACE = "f.code, f.nickname, f.animal, f.color, f.wears, f.shared, h.user_id IS NOT NULL AS hidden";
const HIDDEN = "LEFT JOIN hidden_fans h ON h.user_id = f.user_id";
/** A stored style. Plain if the site no longer knows part of it. */
export const styleOf = (r: { color: string; wears: string; says: string; favorite: string | null }) => cleanStyle(r) ?? cleanStyle({ ...r, favorite: null }) ?? PLAIN;
const faceOf = (r: Row) => { const { color, wears } = styleOf({ ...r, says: "none", favorite: null }); return { animal: r.animal, color, wears }; };
const face = (r: Row): FanFace => ({ code: r.code, nickname: r.hidden ? null : r.nickname, ...faceOf(r), shared: r.shared === 1 && !r.hidden });

export async function loadMyFan(env: CloudflareEnv, userId: string): Promise<MyFan> {
  const [me, friends, blocked] = await env.DB.batch<Row & { accepted: number; mine: number }>([
    env.DB.prepare(`SELECT ${FACE}, f.says, f.favorite FROM fans f ${HIDDEN} WHERE f.user_id = ?1`).bind(userId),
    env.DB.prepare(
      `SELECT ${FACE}, x.accepted, x.asker = ?1 AS mine FROM friends x JOIN fans f ON f.user_id = CASE WHEN x.asker = ?1 THEN x.other ELSE x.asker END ${HIDDEN}
       WHERE x.asker = ?1 OR x.other = ?1 ORDER BY x.created_at DESC`,
    ).bind(userId),
    // As the card was when it was blocked, less a name the owner hid since. Never look at the card itself here.
    env.DB.prepare("SELECT b.code, CASE WHEN h.user_id IS NULL THEN b.nickname END AS nickname, b.animal FROM blocks b LEFT JOIN hidden_fans h ON h.user_id = b.blocked_id WHERE b.user_id = ?1 AND b.code IS NOT NULL").bind(userId),
  ]);
  const own = me.results.at(0);
  const those = (test: (r: { accepted: number; mine: number }) => boolean) => friends.results.filter(test).map(face);
  return {
    fan: own ? { code: own.code, nickname: own.nickname, animal: own.animal, ...styleOf(own), shared: own.shared === 1, hidden: own.hidden === 1 } : null,
    friends: those((r) => r.accepted === 1),
    asks: those((r) => !r.accepted && !r.mine),
    // They have not said yes, so a card that is private by now keeps its nickname to itself.
    sent: those((r) => !r.accepted && r.mine === 1).map((f) => (f.shared ? f : { ...f, nickname: null })),
    blocked: blocked.results.map(({ code, nickname, animal }) => ({ code, nickname, animal, color: PLAIN.color, wears: PLAIN.wears, shared: false })),
  };
}

const LETTERS = "abcdefghijkmnpqrstuvwxyz23456789"; // 32 of them, without the ones that look alike.
/** A random address for a card. It says nothing about the person. */
export const newCode = () => [...crypto.getRandomValues(new Uint8Array(12))].map((n) => LETTERS[n % 32]).join("");
