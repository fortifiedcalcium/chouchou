import { getCloudflareContext } from "@opennextjs/cloudflare";
import { LANGS } from "@/lib/i18n/lang";
import { sitemap } from "@/lib/seo";

export const dynamic = "force-dynamic";

/** Every page and photo, for search engines. Photos change at any moment, so it is made when asked for. */
export async function GET() {
  const { env } = getCloudflareContext();
  const { results } = await env.DB.prepare("SELECT slot, version FROM photos").all<{ slot: string; version: string }>();
  return new Response(sitemap(LANGS, new Map(results.map((r) => [r.slot, r.version]))), { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
