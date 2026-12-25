export const dynamic = "force-static";

/** Which published version is live. An open tab compares it with its own (src/lib/recover.ts). */
export const GET = () => new Response(process.env.SITE_BUILD);
