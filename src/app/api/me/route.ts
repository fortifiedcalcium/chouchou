import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getUser, loginIsOn } from "@/lib/auth";
import { cleanChange, cleanSaved, LISTS, type Change, type Me, type Saved } from "@/lib/saved-rules";

export const dynamic = "force-dynamic";

const reply = (data: unknown, status = 200) => Response.json(data, { status, headers: { "Cache-Control": "private, no-store" } });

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
  return reply({ login: loginIsOn(env), user: user && { name: user.name, email: user.email }, saved: user && (await load(env, user.id)) } satisfies Me);
}

/** Writes must come from our own pages and from someone signed in. */
async function writer(request: Request, env: CloudflareEnv) {
  if (request.headers.get("origin") !== new URL(env.SITE_URL).origin) return reply({ error: "Not allowed." }, 403);
  return (await getUser(request)) ?? reply({ error: "Please sign in again." }, 401);
}

export async function POST(request: Request) {
  const { env } = getCloudflareContext();
  const user = await writer(request, env);
  if (user instanceof Response) return user;
  const change = cleanChange(await request.json().catch(() => null));
  if (!change) return reply({ error: "That could not be saved." }, 400);
  await env.DB.batch(statements(env, user.id, change));
  return reply(await load(env, user.id));
}

/** Deletes the account. Its sessions, choices and vote go with it. */
export async function DELETE(request: Request) {
  const { env } = getCloudflareContext();
  const user = await writer(request, env);
  if (user instanceof Response) return user;
  await env.DB.prepare(`DELETE FROM "user" WHERE id = ?`).bind(user.id).run();
  return reply({ deleted: true });
}
