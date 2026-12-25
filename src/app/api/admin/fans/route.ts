import { getCloudflareContext } from "@opennextjs/cloudflare";
import { fail, refuse } from "@/lib/admin";
import { isCode } from "@/lib/fan-rules";

export const dynamic = "force-dynamic";

const NOT_STORED = { headers: { "Cache-Control": "no-store" } };

/** Nicknames, newest first. No real names or emails. */
export async function GET(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;
  const { results } = await env.DB.prepare("SELECT f.code, f.nickname, f.animal, h.user_id IS NOT NULL AS hidden FROM fans f LEFT JOIN hidden_fans h ON h.user_id = f.user_id ORDER BY f.named_at DESC LIMIT 500").all();
  return Response.json({ fans: results }, NOT_STORED);
}

/** { code, hidden } */
export async function POST(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;
  const body = (await request.json().catch(() => null)) as { code?: unknown; hidden?: unknown } | null;
  if (!isCode(body?.code) || typeof body.hidden !== "boolean") return fail(400, "That could not be saved.");
  await env.DB.prepare(
    body.hidden
      ? "INSERT INTO hidden_fans (user_id) SELECT user_id FROM fans WHERE code = ? ON CONFLICT DO NOTHING"
      : "DELETE FROM hidden_fans WHERE user_id = (SELECT user_id FROM fans WHERE code = ?)",
  ).bind(body.code).run();
  return Response.json({ code: body.code, hidden: body.hidden }, NOT_STORED);
}
