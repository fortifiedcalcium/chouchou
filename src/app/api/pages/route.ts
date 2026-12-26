import { getCloudflareContext } from "@opennextjs/cloudflare";
import { isAbout } from "@/lib/page-rules";

export const dynamic = "force-dynamic";

/** What was posted for one group or member page, or null. Drafts and hidden pages never come from here. */
export async function GET(request: Request) {
  const about = new URL(request.url).searchParams.get("about");
  if (!isAbout(about)) return Response.json({ error: "There is no such page." }, { status: 404 });
  const row = await getCloudflareContext().env.DB.prepare("SELECT content FROM pages WHERE about = ? AND shown = 1").bind(about).first<{ content: string }>();
  return new Response(row?.content ?? "null", { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=60" } });
}
