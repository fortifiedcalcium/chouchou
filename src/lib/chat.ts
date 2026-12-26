import { reply } from "./auth";
import { CHAT, cleanMessage, type Message, type Writer } from "./chat-rules";

// Server side of the team chat. `user` is null for the owner. Whoever calls this has checked who is asking.
async function messages(env: CloudflareEnv, user: string | null, before = Number.MAX_SAFE_INTEGER) {
  const { results } = await env.DB.prepare(
    `SELECT m.id, m.role, COALESCE(m.user_id, '') = COALESCE(?1, '') AS mine, m.text, m.sent_at AS sentAt, CASE WHEN h.user_id IS NULL THEN f.nickname END AS name, f.animal
     FROM team_messages m LEFT JOIN fans f ON f.user_id = m.user_id LEFT JOIN hidden_fans h ON h.user_id = m.user_id WHERE m.id < ?2 ORDER BY m.id DESC LIMIT ?3`,
  ).bind(user, before, CHAT.page).all<Omit<Message, "mine"> & { mine: number }>();
  return reply({ messages: results.map((m) => ({ ...m, mine: m.mine === 1 })).reverse() });
}

/** The newest messages, or older ones with ?before=. Oldest first. */
export function readChat(env: CloudflareEnv, request: Request, user: string | null) {
  const before = Number(new URL(request.url).searchParams.get("before") ?? NaN);
  return messages(env, user, Number.isSafeInteger(before) && before > 0 ? before : undefined);
}

/** { text } writes. { remove } takes a message away: your own, or any if you are the owner. */
export async function writeChat(env: CloudflareEnv, request: Request, user: string | null, role: Writer) {
  const body = (await request.json().catch(() => null)) as { text?: unknown; remove?: unknown } | null;
  if (Number.isSafeInteger(body?.remove)) {
    await env.DB.prepare("DELETE FROM team_messages WHERE id = ?1 AND (?2 IS NULL OR user_id = ?2)").bind(body!.remove as number, user).run();
    return messages(env, user);
  }
  const text = cleanMessage(body?.text);
  if (!text) return reply({ error: "That could not be sent." }, 400);
  const saved = await env.DB.prepare(
    `INSERT INTO team_messages (user_id, role, text)
     SELECT ?1, ?2, ?3 WHERE ?1 IS NULL OR (SELECT COUNT(*) FROM team_messages WHERE user_id = ?1 AND sent_at > unixepoch() - 60) < ?4`,
  ).bind(user, role, text, CHAT.aMinute).run();
  return saved.meta.changes ? messages(env, user) : reply({ error: "Please wait a minute." }, 429);
}
