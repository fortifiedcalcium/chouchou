import { getCloudflareContext } from "@opennextjs/cloudflare";

export const dynamic = "force-dynamic";

/** The birthdays the owner accepted on the site, for the job that puts them in the files. They are on the public pages too. */
export async function GET() {
  const { results } = await getCloudflareContext().env.DB.prepare("SELECT about, born FROM births ORDER BY about").all<{ about: string; born: string }>();
  return Response.json(Object.fromEntries(results.map((r) => [r.about, r.born])), { headers: { "Cache-Control": "public, max-age=60" } });
}
