import { getCloudflareContext } from "@opennextjs/cloudflare";
import { cleanWish } from "@/lib/adopt-rules";
import { adopt, adoptionsOf } from "@/lib/adopt-store";
import { APPLICATIONS_OPEN, cleanApplication } from "@/lib/apply-rules";
import { getUser, getWriter, reply } from "@/lib/auth";
import { roleOf } from "@/lib/team";

export const dynamic = "force-dynamic";

/** Your own application and the groups you look after or asked for. */
export async function GET(request: Request) {
  const { env } = getCloudflareContext();
  const user = await getUser(request);
  if (!user) return reply({ error: "Please sign in." }, 401);
  const row = await env.DB.prepare("SELECT role, helps, languages, why FROM applications WHERE user_id = ?").bind(user.id).first<Record<"role" | "helps" | "languages" | "why", string>>();
  return reply({ application: row && { ...row, helps: JSON.parse(row.helps), languages: JSON.parse(row.languages) }, adoptions: await adoptionsOf(env, user.id) });
}

/** { role, helps, languages, why, wish: { groups, credit }, adult: true }. Sending again replaces the first one. Only contributors look after groups. */
export async function POST(request: Request) {
  const { env } = getCloudflareContext();
  const user = await getWriter(request, env);
  if (user instanceof Response) return user;
  if (!APPLICATIONS_OPEN) return reply({ error: "Applications are closed." }, 403);
  const body = (await request.json().catch(() => null)) as { adult?: unknown; wish?: unknown } | null;
  const application = cleanApplication(body);
  const wish = application?.role === "contributor" ? cleanWish(body?.wish) : { groups: [], credit: false };
  if (!application || !wish || body?.adult !== true) return reply({ error: "That could not be saved." }, 400);
  await env.DB.batch([env.DB.prepare(
    `INSERT INTO applications (user_id, role, helps, languages, why) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT (user_id) DO UPDATE SET role = excluded.role, helps = excluded.helps, languages = excluded.languages, why = excluded.why, mark = 'new', sent_at = unixepoch()`,
  ).bind(user.id, application.role, JSON.stringify(application.helps), JSON.stringify(application.languages), application.why), ...adopt(env, user.id, wish)]);
  return reply({ application, adoptions: await adoptionsOf(env, user.id) });
}

/** { wish: { groups, credit } } from someone who is a contributor already. Groups that are left out go. */
export async function PUT(request: Request) {
  const { env } = getCloudflareContext();
  const user = await getWriter(request, env);
  if (user instanceof Response) return user;
  if ((await roleOf(env, user.id)) !== "contributor") return reply({ error: "Not allowed." }, 403);
  const body = (await request.json().catch(() => null)) as { wish?: unknown } | null;
  const wish = cleanWish(body?.wish);
  if (!wish) return reply({ error: "That could not be saved." }, 400);
  await env.DB.batch(adopt(env, user.id, wish));
  return reply({ adoptions: await adoptionsOf(env, user.id) });
}

/** Takes your application back, and your wish for groups unless you are on the team. */
export async function DELETE(request: Request) {
  const { env } = getCloudflareContext();
  const user = await getWriter(request, env);
  if (user instanceof Response) return user;
  await env.DB.batch([
    env.DB.prepare("DELETE FROM applications WHERE user_id = ?").bind(user.id),
    env.DB.prepare("DELETE FROM keepers WHERE user_id = ?1 AND ?1 NOT IN (SELECT user_id FROM helpers)").bind(user.id),
  ]);
  return reply({ application: null, adoptions: await adoptionsOf(env, user.id) });
}
