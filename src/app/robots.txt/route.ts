import { SITE } from "@/lib/seo";

export const dynamic = "force-static";

// Nothing is closed off here: search engines need /api/photos to see the photos, and personal pages say "noindex" themselves.
export const GET = () => new Response(`User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
