import { getCloudflareContext } from "@opennextjs/cloudflare";
import { fail, refuse } from "@/lib/admin";
import { waitingKey } from "@/lib/photo-store";

export const dynamic = "force-dynamic";

/** A waiting photo, for the owner's eyes only. */
export async function GET(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;
  const id = new URL(request.url).searchParams.get("id") ?? "";
  const photo = /^[0-9a-f-]{36}$/.test(id) ? await env.PHOTOS.get(waitingKey(id, 1200)) : null;
  if (!photo) return fail(404, "That photo is gone.");
  return new Response(photo.body as ReadableStream, { headers: { "Content-Type": "image/webp", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
}
