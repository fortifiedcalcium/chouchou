import { getCloudflareContext } from "@opennextjs/cloudflare";
import { fail, refuse } from "@/lib/admin";
import { MARKS, ROLES, type Mailed } from "@/lib/apply-rules";
import { mailIsOn, sendMail } from "@/lib/mail";
import type { Role } from "@/lib/team-rules";
import { roleOf } from "@/lib/team";
import { welcomeEmail } from "@/lib/welcome";

export const dynamic = "force-dynamic";

/** Applications, newest first, with the email address people were told would be used to answer them, and who is on the team. */
async function everything(env: CloudflareEnv, mailed?: Mailed) {
  const [applications, team] = await env.DB.batch<Record<string, string>>([
    env.DB.prepare(
      `SELECT a.user_id AS id, u.email, f.nickname, a.role, a.helps, a.languages, a.why, a.mark, a.sent_at AS sentAt
       FROM applications a JOIN "user" u ON u.id = a.user_id LEFT JOIN fans f ON f.user_id = a.user_id ORDER BY a.sent_at DESC LIMIT 500`,
    ),
    env.DB.prepare(
      `SELECT h.user_id AS id, u.email, f.nickname, h.role, h.since
       FROM helpers h JOIN "user" u ON u.id = h.user_id LEFT JOIN fans f ON f.user_id = h.user_id ORDER BY h.since DESC`,
    ),
  ]);
  return Response.json(
    { applications: applications.results.map((r) => ({ ...r, helps: JSON.parse(r.helps), languages: JSON.parse(r.languages) })), team: team.results, mailOn: mailIsOn(env), mailed },
    { headers: { "Cache-Control": "no-store" } },
  );
}

/** Writes to someone who is on the team, at the address of their account. */
async function welcome(env: CloudflareEnv, id: string): Promise<Mailed | undefined> {
  const person = await env.DB.prepare(`SELECT u.email, h.role, f.nickname FROM helpers h JOIN "user" u ON u.id = h.user_id LEFT JOIN fans f ON f.user_id = h.user_id WHERE h.user_id = ?`).bind(id).first<{ email: string; role: Role; nickname: string | null }>();
  if (!person || !mailIsOn(env)) return;
  return { to: person.email, sent: await sendMail(env, { to: person.email, ...welcomeEmail(person.role, env.SITE_URL, person.nickname) }) };
}

export async function GET(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;
  return everything(env);
}

/** { id, mark } sorts an application. { id, role } gives a role, or takes it away with null. Someone new on the team gets the welcome email, and { id, welcome: true } sends it again. */
export async function POST(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;
  const body = (await request.json().catch(() => null)) as { id?: unknown; mark?: unknown; role?: unknown; welcome?: unknown } | null;
  const mark = MARKS.find((m) => m === body?.mark);
  const role = ROLES.find((r) => r === body?.role);
  if (typeof body?.id !== "string" || !(mark || role || body.role === null || body.welcome === true)) return fail(400, "That could not be saved.");
  if (body.welcome === true) return everything(env, await welcome(env, body.id));
  if (mark) await env.DB.prepare("UPDATE applications SET mark = ? WHERE user_id = ?").bind(mark, body.id).run();
  else if (role) {
    const isNew = !(await roleOf(env, body.id));
    // Only people who applied, and so said they are 18 or older, or who are on the team already.
    await env.DB.prepare(
      `INSERT INTO helpers (user_id, role) SELECT id, ?2 FROM "user" WHERE id = ?1 AND (id IN (SELECT user_id FROM applications) OR id IN (SELECT user_id FROM helpers))
       ON CONFLICT DO UPDATE SET role = excluded.role`,
    ).bind(body.id, role).run();
    if (isNew) return everything(env, await welcome(env, body.id));
  } else await env.DB.prepare("DELETE FROM helpers WHERE user_id = ?").bind(body.id).run();
  return everything(env);
}
