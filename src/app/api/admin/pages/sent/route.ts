import { getCloudflareContext } from "@opennextjs/cloudflare";
import { fail, refuse } from "@/lib/admin";
import { reply } from "@/lib/auth";
import { answerPage, sentPages } from "@/lib/page-store";

export const dynamic = "force-dynamic";

/** Pages contributors say are ready. */
export async function GET(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;
  return reply({ pages: await sentPages(env) });
}

/** { id, version, use }. Using one puts it on the site. Otherwise it goes back to the contributor, who keeps the draft. */
export async function POST(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;
  const body = (await request.json().catch(() => null)) as { id?: unknown; version?: unknown; use?: unknown } | null;
  if (typeof body?.id !== "string" || typeof body.version !== "string" || typeof body.use !== "boolean") return fail(400, "That could not be saved.");
  return answerPage(env, body.id, body.version, body.use);
}
