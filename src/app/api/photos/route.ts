import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { PhotoRow } from "@/lib/photo-rules";

export const dynamic = "force-dynamic";

/** Which slots have a photo, as { slot: version }. */
export async function GET() {
  const { env } = getCloudflareContext();
  const { results } = await env.DB.prepare("SELECT slot, version FROM photos").all<Pick<PhotoRow, "slot" | "version">>();
  return Response.json(Object.fromEntries(results.map((r) => [r.slot, r.version])), { headers: { "Cache-Control": "public, max-age=60" } });
}
