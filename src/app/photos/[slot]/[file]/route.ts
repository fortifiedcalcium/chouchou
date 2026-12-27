import { getCloudflareContext } from "@opennextjs/cloudflare";
import { photoSlots } from "@/lib/data";
import { isAlbumSlot } from "@/lib/page-rules";
import { photoNow } from "@/lib/photo-rules";

const FILE = /^[0-9a-f-]{36}-(1200|480)\.webp$/;

export async function GET(_: Request, { params }: { params: Promise<{ slot: string; file: string }> }) {
  const { slot, file } = await params;
  // The address that stays the same leads to the photo that is up now.
  if (photoNow(slot).endsWith(`/${file}`) && photoSlots.some((p) => p.slot === slot)) {
    const now = await getCloudflareContext().env.DB.prepare("SELECT version FROM photos WHERE slot = ?").bind(slot).first<{ version: string }>();
    if (now) return new Response(null, { status: 302, headers: { Location: `/photos/${slot}/${now.version}-1200.webp`, "Cache-Control": "public, max-age=3600" } });
  }
  const known = FILE.test(file) && (photoSlots.some((p) => p.slot === slot) || isAlbumSlot(slot));
  const photo = known ? await getCloudflareContext().env.PHOTOS.get(`${slot}/${file}`) : null;
  if (!photo) return new Response("Not found", { status: 404 });
  // Every upload gets a new file name, so a file never changes.
  return new Response(photo.body as ReadableStream, {
    headers: { "Content-Type": "image/webp", "Content-Length": String(photo.size), "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
  });
}
