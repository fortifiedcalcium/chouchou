import { getCloudflareContext } from "@opennextjs/cloudflare";
import { fail, refuse } from "@/lib/admin";
import { MARKS, ROLES } from "@/lib/apply-rules";

export const dynamic = "force-dynamic";

/** Applications, newest first, with the email address people were told would be used to answer them, and who is on the team. */
async function everything(env: CloudflareEnv) {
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
    { applications: applications.results.map((r) => ({ ...r, helps: JSON.parse(r.helps), languages: JSON.parse(r.languages) })), team: team.results },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function GET(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;
  return everything(env);
}

/** { id, mark } sorts an application. { id, role } gives a role, or takes it away with null. */
export async function POST(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;
  const body = (await request.json().catch(() => null)) as { id?: unknown; mark?: unknown; role?: unknown } | null;
  const mark = MARKS.find((m) => m === body?.mark);
  const role = ROLES.find((r) => r === body?.role);
  if (typeof body?.id !== "string" || !(mark || role || body.role === null)) return fail(400, "That could not be saved.");
  if (mark) await env.DB.prepare("UPDATE applications SET mark = ? WHERE user_id = ?").bind(mark, body.id).run();
  else if (role) {
    // Only people who applied, and so said they are 18 or older, or who are on the team already.
    await env.DB.prepare(
      `INSERT INTO helpers (user_id, role) SELECT id, ?2 FROM "user" WHERE id = ?1 AND (id IN (SELECT user_id FROM applications) OR id IN (SELECT user_id FROM helpers))
       ON CONFLICT DO UPDATE SET role = excluded.role`,
    ).bind(body.id, role).run();
  } else await env.DB.prepare("DELETE FROM helpers WHERE user_id = ?").bind(body.id).run();
  return everything(env);
}
