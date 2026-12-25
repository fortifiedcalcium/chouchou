import { getCloudflareContext } from "@opennextjs/cloudflare";
import { fail, refuse } from "@/lib/admin";
import { fetchPicture, PictureError } from "@/lib/fetch-picture";

export const dynamic = "force-dynamic";

/** Gets a picture from a pasted link, so the upload page can shrink it like any other file. Nothing is stored here. */
export async function POST(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;
  if (Number(request.headers.get("content-length") ?? Infinity) > 10_000) return fail(413, "That link is too long.");
  const body = await request.json().catch(() => null);
  const link = body && typeof body === "object" && "link" in body ? body.link : null;
  if (typeof link !== "string") return fail(400, "Paste a link first.");
  try {
    const { data, type } = await fetchPicture(link.trim());
    return new Response(data, { headers: { "Content-Type": type, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
  } catch (error) {
    if (error instanceof PictureError) return fail(422, error.message);
    throw error;
  }
}
