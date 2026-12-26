import { getCloudflareContext } from "@opennextjs/cloudflare";
import { isAbout } from "@/lib/page-rules";
import { thanked } from "@/lib/thanks";

export const dynamic = "force-dynamic";

/** The nicknames of contributors who helped with a page, only of those who wanted it shown. */
export async function GET(request: Request) {
  const about = new URL(request.url).searchParams.get("about");
  if (!isAbout(about)) return Response.json({ error: "There is no such page." }, { status: 404 });
  return Response.json(await thanked(getCloudflareContext().env, about), { headers: { "Cache-Control": "public, max-age=60" } });
}
