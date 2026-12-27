import { getCloudflareContext } from "@opennextjs/cloudflare";
import { adoptionsOf } from "@/lib/adopt-store";
import { getUser, getWriter, reply } from "@/lib/auth";
import type { Credit } from "@/lib/milestone-rules";
import { loadNames, roleOf } from "@/lib/team";
import { cleanIdea, MOST_WAITING, type Suggestion, type Team } from "@/lib/team-rules";

export const dynamic = "force-dynamic";

const NOT_YOURS = { error: "This is not part of your role." };

async function load(env: CloudflareEnv, userId: string, role: Team["role"]): Promise<Team> {
  if (role === "moderator") return { role, names: await loadNames(env) };
  const [{ results: sent }, adoptions, { results: credits }, helper] = await Promise.all([
    env.DB.prepare("SELECT id, kind, about, text, source, state, sent_at AS sentAt FROM suggestions WHERE user_id = ? ORDER BY sent_at DESC LIMIT 200").bind(userId).all<Suggestion>(),
    adoptionsOf(env, userId),
    env.DB.prepare("SELECT about, kind, item FROM page_credits WHERE user_id = ?1 UNION ALL SELECT about, 'help', '' FROM page_helps WHERE user_id = ?1").bind(userId).all<Credit>(),
    env.DB.prepare("SELECT credit FROM helpers WHERE user_id = ?").bind(userId).first<{ credit: number }>(),
  ]);
  return { role, sent, adoptions: adoptions.list, credits, named: helper?.credit === 1 };
}

/** What your role needs: nicknames for a moderator, your own suggestions and milestones for a contributor. */
export async function GET(request: Request) {
  const { env } = getCloudflareContext();
  const user = await getUser(request);
  if (!user) return reply({ error: "Please sign in." }, 401);
  const role = await roleOf(env, user.id);
  return role ? reply(await load(env, user.id, role)) : reply(NOT_YOURS, 403);
}

/** Moderators send { id, hidden }. Contributors send { kind, about, text, source }, or { named } to say whether pages may thank them by nickname. */
export async function POST(request: Request) {
  const { env } = getCloudflareContext();
  const user = await getWriter(request, env);
  if (user instanceof Response) return user;
  const role = await roleOf(env, user.id);
  if (!role) return reply(NOT_YOURS, 403);
  const body = (await request.json().catch(() => null)) as { id?: unknown; hidden?: unknown; named?: unknown } | null;

  if (role === "moderator") {
    if (typeof body?.id !== "string" || typeof body.hidden !== "boolean") return reply(NOT_YOURS, 403);
    await (body.hidden
      ? env.DB.prepare("INSERT INTO hidden_fans (user_id, by_user) SELECT user_id, ?2 FROM fans WHERE user_id = ?1 ON CONFLICT DO NOTHING").bind(body.id, user.id)
      : env.DB.prepare("DELETE FROM hidden_fans WHERE user_id = ? AND by_user IS NOT NULL").bind(body.id)
    ).run();
  } else if (typeof body?.named === "boolean") {
    await env.DB.prepare("UPDATE helpers SET credit = ? WHERE user_id = ?").bind(body.named ? 1 : 0, user.id).run();
  } else {
    const idea = cleanIdea(body);
    if (!idea) return reply({ error: "That could not be saved." }, 400);
    const saved = await env.DB.prepare(
      `INSERT INTO suggestions (id, user_id, kind, about, text, source)
       SELECT ?1, ?2, ?3, ?4, ?5, ?6 WHERE (SELECT COUNT(*) FROM suggestions WHERE user_id = ?2 AND state = 'waiting') < ?7`,
    ).bind(crypto.randomUUID(), user.id, idea.kind, idea.about, idea.text, idea.source, MOST_WAITING).run();
    if (saved.meta.changes === 0) return reply({ error: "Too many are waiting." }, 429);
  }
  return reply(await load(env, user.id, role));
}
