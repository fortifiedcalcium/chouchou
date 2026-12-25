import { getCloudflareContext } from "@opennextjs/cloudflare";
import { fail, refuse } from "@/lib/admin";
import { loadNames } from "@/lib/team";

export const dynamic = "force-dynamic";

const NOT_STORED = { headers: { "Cache-Control": "no-store" } };

/** Nicknames, newest first. No real names or emails. */
export async function GET(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;
  return Response.json({ names: await loadNames(env) }, NOT_STORED);
}

/** { id, hidden }. What the owner hides, moderators cannot show again. */
export async function POST(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;
  const body = (await request.json().catch(() => null)) as { id?: unknown; hidden?: unknown } | null;
  if (typeof body?.id !== "string" || typeof body.hidden !== "boolean") return fail(400, "That could not be saved.");
  await env.DB.prepare(
    body.hidden
      ? "INSERT INTO hidden_fans (user_id) SELECT user_id FROM fans WHERE user_id = ? ON CONFLICT DO UPDATE SET by_user = NULL"
      : "DELETE FROM hidden_fans WHERE user_id = ?",
  ).bind(body.id).run();
  return Response.json({ names: await loadNames(env) }, NOT_STORED);
}
