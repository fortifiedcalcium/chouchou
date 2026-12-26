import { getCloudflareContext } from "@opennextjs/cloudflare";
import { refuse } from "@/lib/admin";
import { factEdits, saveEdit } from "@/lib/fact-store";
import { groups } from "@/lib/data";

export const dynamic = "force-dynamic";

const answer = async (env: CloudflareEnv, group: string) => new Response(await factEdits(env, group), { headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

/** The changes of ?group= as they are this moment. */
export async function GET(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;
  const group = new URL(request.url).searchParams.get("group");
  if (!group || !groups.some((g) => g.slug === group)) return Response.json({ error: "There is no such group." }, { status: 404 });
  return answer(env, group);
}

/** { about, lang, en, old, now } changes one fact on the site. */
export async function POST(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;
  const body = (await request.json().catch(() => null)) as { about?: string } | null;
  return (await saveEdit(env, body)) ?? answer(env, body!.about!.split("/")[0]);
}
