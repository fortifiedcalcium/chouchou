import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { PhotoRow } from "@/lib/photo-rules";

export const dynamic = "force-dynamic";

/** Which slots have a photo, as { slot: "version x y zoom" }. */
export async function GET() {
  const { env } = getCloudflareContext();
  const { results } = await env.DB.prepare("SELECT slot, version, place, zoom FROM photos").all<Omit<PhotoRow, "bytes">>();
  return Response.json(Object.fromEntries(results.map((r) => [r.slot, `${r.version} ${r.place} ${r.zoom}`])), { headers: { "Cache-Control": "public, max-age=60" } });
}
