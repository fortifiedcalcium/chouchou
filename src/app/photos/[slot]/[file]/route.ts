import { getCloudflareContext } from "@opennextjs/cloudflare";
import { photoSlots } from "@/lib/data";
import { isAlbumSlot } from "@/lib/page-rules";

const FILE = /^[0-9a-f-]{36}-(1200|480)\.webp$/;

export async function GET(_: Request, { params }: { params: Promise<{ slot: string; file: string }> }) {
  const { slot, file } = await params;
  const known = FILE.test(file) && (photoSlots.some((p) => p.slot === slot) || isAlbumSlot(slot));
  const photo = known ? await getCloudflareContext().env.PHOTOS.get(`${slot}/${file}`) : null;
  if (!photo) return new Response("Not found", { status: 404 });
  // Every upload gets a new file name, so a file never changes.
  return new Response(photo.body as ReadableStream, {
    headers: { "Content-Type": "image/webp", "Content-Length": String(photo.size), "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
  });
}
