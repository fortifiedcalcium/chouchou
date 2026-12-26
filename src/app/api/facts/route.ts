import { getCloudflareContext } from "@opennextjs/cloudflare";
import { factEdits } from "@/lib/fact-store";
import { groups } from "@/lib/data";

export const dynamic = "force-dynamic";

/** The facts the owner changed for one group and its members. */
export async function GET(request: Request) {
  const group = new URL(request.url).searchParams.get("group");
  if (!group || !groups.some((g) => g.slug === group)) return Response.json({ error: "There is no such group." }, { status: 404 });
  return new Response(await factEdits(getCloudflareContext().env, group), { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=60" } });
}
