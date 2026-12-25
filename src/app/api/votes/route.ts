import { getCloudflareContext } from "@opennextjs/cloudflare";
import { sampleGroup } from "@/lib/data";

export const dynamic = "force-dynamic";

/** Votes per member, as { "blackpink/jisoo": 3 }. Members without votes are left out. */
export async function GET() {
  const { results } = await getCloudflareContext()
    .env.DB.prepare("SELECT member_id, COUNT(*) AS votes FROM votes WHERE group_slug = ? GROUP BY member_id")
    .bind(sampleGroup.slug)
    .all<{ member_id: string; votes: number }>();
  return Response.json(Object.fromEntries(results.map((r) => [r.member_id, r.votes])), { headers: { "Cache-Control": "no-store" } });
}
