import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getUser, getWriter, reply } from "@/lib/auth";
import { cleanStyle, isAnimal } from "@/lib/fan-rules";
import { loadMyFan, newCode } from "@/lib/fans";
import { checkNickname } from "@/lib/nickname";

export const dynamic = "force-dynamic";

/** Your own card, friends and requests. */
export async function GET(request: Request) {
  const { env } = getCloudflareContext();
  const user = await getUser(request);
  return user ? reply(await loadMyFan(env, user.id)) : reply({ error: "Please sign in." }, 401);
}

/** One of { nickname, animal, color, wears, says, favorite }, { shared: true or false } or { newCode: true }. */
export async function POST(request: Request) {
  const { env } = getCloudflareContext();
  const user = await getWriter(request, env);
  if (user instanceof Response) return user;
  const body = ((await request.json().catch(() => null)) ?? {}) as Record<string, unknown>;

  if ("nickname" in body) {
    const checked = checkNickname(body.nickname);
    if ("problem" in checked) return reply(checked, 422);
    if (!isAnimal(body.animal)) return reply({ error: "Pick an animal." }, 400);
    const style = cleanStyle(body);
    if (!style) return reply({ error: "That could not be saved." }, 400);
    await env.DB.prepare(
      `INSERT INTO fans (user_id, code, nickname, animal, color, wears, says, favorite) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (user_id) DO UPDATE SET animal = excluded.animal, color = excluded.color, wears = excluded.wears, says = excluded.says, favorite = excluded.favorite, named_at = CASE WHEN nickname = excluded.nickname THEN named_at ELSE unixepoch() END, nickname = excluded.nickname`,
    ).bind(user.id, newCode(), checked.nickname, body.animal, style.color, style.wears, style.says, style.favorite).run();
  } else if (typeof body.shared === "boolean") {
    await env.DB.prepare("UPDATE fans SET shared = ? WHERE user_id = ?").bind(body.shared ? 1 : 0, user.id).run();
  } else if (body.newCode === true) {
    // Whoever asked with the old code and got no answer yet loses that request too, or it would lead them to the new code. Friends stay.
    await env.DB.batch([
      env.DB.prepare("UPDATE fans SET code = ? WHERE user_id = ?").bind(newCode(), user.id),
      env.DB.prepare("DELETE FROM friends WHERE other = ? AND accepted = 0").bind(user.id),
    ]);
  } else return reply({ error: "That could not be saved." }, 400);
  return reply(await loadMyFan(env, user.id));
}

/** Deletes the card, and with it all friends and requests. The account stays. */
export async function DELETE(request: Request) {
  const { env } = getCloudflareContext();
  const user = await getWriter(request, env);
  if (user instanceof Response) return user;
  await env.DB.prepare("DELETE FROM fans WHERE user_id = ?").bind(user.id).run();
  return reply(await loadMyFan(env, user.id));
}
