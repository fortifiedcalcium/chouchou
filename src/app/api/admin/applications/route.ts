import { getCloudflareContext } from "@opennextjs/cloudflare";
import { fail, refuse } from "@/lib/admin";
import { MARKS } from "@/lib/apply-rules";

export const dynamic = "force-dynamic";

const NOT_STORED = { headers: { "Cache-Control": "no-store" } };

/** Applications, newest first, with the email address people were told would be used to answer them. */
export async function GET(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;
  const { results } = await env.DB.prepare(
    `SELECT a.user_id AS id, u.email, f.nickname, a.role, a.helps, a.languages, a.why, a.mark, a.sent_at AS sentAt
     FROM applications a JOIN "user" u ON u.id = a.user_id LEFT JOIN fans f ON f.user_id = a.user_id ORDER BY a.sent_at DESC LIMIT 500`,
  ).all<Record<string, string>>();
  return Response.json({ applications: results.map((r) => ({ ...r, helps: JSON.parse(r.helps), languages: JSON.parse(r.languages) })) }, NOT_STORED);
}

/** { id, mark } */
export async function POST(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;
  const body = (await request.json().catch(() => null)) as { id?: unknown; mark?: unknown } | null;
  const mark = MARKS.find((m) => m === body?.mark);
  if (typeof body?.id !== "string" || !mark) return fail(400, "That could not be saved.");
  await env.DB.prepare("UPDATE applications SET mark = ? WHERE user_id = ?").bind(mark, body.id).run();
  return Response.json({ id: body.id, mark }, NOT_STORED);
}
