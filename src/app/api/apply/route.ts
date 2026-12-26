import { getCloudflareContext } from "@opennextjs/cloudflare";
import { cleanAdoption } from "@/lib/adopt-rules";
import { adopt, adoptionOf, isTaken } from "@/lib/adopt-store";
import { APPLICATIONS_OPEN, cleanApplication } from "@/lib/apply-rules";
import { getUser, getWriter, reply } from "@/lib/auth";
import { roleOf } from "@/lib/team";

export const dynamic = "force-dynamic";

/** Your own application and the group you want to look after, or null for each. */
export async function GET(request: Request) {
  const { env } = getCloudflareContext();
  const user = await getUser(request);
  if (!user) return reply({ error: "Please sign in." }, 401);
  const row = await env.DB.prepare("SELECT role, helps, languages, why FROM applications WHERE user_id = ?").bind(user.id).first<Record<"role" | "helps" | "languages" | "why", string>>();
  return reply({ application: row && { ...row, helps: JSON.parse(row.helps), languages: JSON.parse(row.languages) }, adoption: await adoptionOf(env, user.id) });
}

/** { role, helps, languages, why, adoption, adult: true }. Sending again replaces the first one. Only contributors look after a group. */
export async function POST(request: Request) {
  const { env } = getCloudflareContext();
  const user = await getWriter(request, env);
  if (user instanceof Response) return user;
  if (!APPLICATIONS_OPEN) return reply({ error: "Applications are closed." }, 403);
  const body = (await request.json().catch(() => null)) as { adult?: unknown; adoption?: unknown } | null;
  const application = cleanApplication(body);
  if (!application || body?.adult !== true) return reply({ error: "That could not be saved." }, 400);
  const wish = application.role === "contributor" ? cleanAdoption(body.adoption) : null;
  if (wish && (await isTaken(env, user.id, wish.group))) return reply({ error: "Someone already looks after that group." }, 409);
  await env.DB.batch([env.DB.prepare(
    `INSERT INTO applications (user_id, role, helps, languages, why) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT (user_id) DO UPDATE SET role = excluded.role, helps = excluded.helps, languages = excluded.languages, why = excluded.why, mark = 'new', sent_at = unixepoch()`,
  ).bind(user.id, application.role, JSON.stringify(application.helps), JSON.stringify(application.languages), application.why), adopt(env, user.id, wish)]);
  return reply({ application, adoption: await adoptionOf(env, user.id) });
}

/** { adoption } from someone who is a contributor already. Null stops looking after a group. */
export async function PUT(request: Request) {
  const { env } = getCloudflareContext();
  const user = await getWriter(request, env);
  if (user instanceof Response) return user;
  if ((await roleOf(env, user.id)) !== "contributor") return reply({ error: "Not allowed." }, 403);
  const body = (await request.json().catch(() => null)) as { adoption?: unknown } | null;
  const wish = cleanAdoption(body?.adoption);
  if (!wish && body?.adoption !== null) return reply({ error: "That could not be saved." }, 400);
  if (wish && (await isTaken(env, user.id, wish.group))) return reply({ error: "Someone already looks after that group." }, 409);
  await adopt(env, user.id, wish).run();
  return reply({ adoption: await adoptionOf(env, user.id) });
}

/** Takes your application back, and your wish for a group unless you are on the team. */
export async function DELETE(request: Request) {
  const { env } = getCloudflareContext();
  const user = await getWriter(request, env);
  if (user instanceof Response) return user;
  await env.DB.batch([
    env.DB.prepare("DELETE FROM applications WHERE user_id = ?").bind(user.id),
    env.DB.prepare("DELETE FROM keepers WHERE user_id = ?1 AND ?1 NOT IN (SELECT user_id FROM helpers)").bind(user.id),
  ]);
  return reply({ application: null, adoption: await adoptionOf(env, user.id) });
}
