import { getCloudflareContext } from "@opennextjs/cloudflare";
import { keepers } from "@/lib/adopt-store";

export const dynamic = "force-dynamic";

/** Which groups have someone who looks after them, with the nickname only of those who wanted it shown. */
export async function GET() {
  return Response.json(await keepers(getCloudflareContext().env), { headers: { "Cache-Control": "public, max-age=60" } });
}
