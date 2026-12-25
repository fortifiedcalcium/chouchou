import { getCloudflareContext } from "@opennextjs/cloudflare";
import { fail, refuse } from "@/lib/admin";
import { photoSlots } from "@/lib/data";
import { isWebp, MAX_BYTES, MAX_TOTAL, photoKey, SIZES, type PhotoRow } from "@/lib/photo-rules";

export const dynamic = "force-dynamic";

const findPhoto = (env: CloudflareEnv, slot: string) =>
  env.DB.prepare("SELECT slot, version, bytes FROM photos WHERE slot = ?").bind(slot).first<PhotoRow>();
const deleteFiles = (env: CloudflareEnv, slot: string, version: string) => env.PHOTOS.delete(SIZES.map((s) => photoKey(slot, version, s)));

export async function GET(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;
  const { results } = await env.DB.prepare("SELECT slot, version, bytes FROM photos").all<PhotoRow>();
  return Response.json({ photos: results }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;

  const limit = SIZES.reduce((sum, s) => sum + MAX_BYTES[s], 10_000);
  if (Number(request.headers.get("content-length") ?? Infinity) > limit) return fail(413, "That photo is too large.");
  const form = await request.formData().catch(() => null);
  const slot = form?.get("slot");
  if (typeof slot !== "string" || !photoSlots.some((p) => p.slot === slot)) return fail(400, "That is not a photo space on the site.");

  const files: { size: (typeof SIZES)[number]; data: Uint8Array<ArrayBuffer> }[] = [];
  for (const size of SIZES) {
    const file = form?.get(String(size));
    if (!(file instanceof Blob)) return fail(400, `The ${size}px photo is missing.`);
    if (file.size > MAX_BYTES[size]) return fail(413, "That photo is too large.");
    const data = new Uint8Array(await file.arrayBuffer());
    if (!isWebp(data)) return fail(415, "Only WebP photos can be stored.");
    files.push({ size, data });
  }

  const bytes = files.reduce((sum, f) => sum + f.data.length, 0);
  const version = crypto.randomUUID();
  const old = await findPhoto(env, slot);
  try {
    await Promise.all(files.map((f) => env.PHOTOS.put(photoKey(slot, version, f.size), f.data, { httpMetadata: { contentType: "image/webp" } })));
    // The storage limit is checked inside the write itself, so two uploads at once cannot both slip under it.
    const saved = await env.DB.prepare(
      `INSERT INTO photos (slot, version, bytes)
       SELECT ?1, ?2, ?3 WHERE (SELECT COALESCE(SUM(bytes), 0) FROM photos WHERE slot <> ?1) + ?3 <= ?4
       ON CONFLICT (slot) DO UPDATE SET version = excluded.version, bytes = excluded.bytes, updated_at = CURRENT_TIMESTAMP`,
    ).bind(slot, version, bytes, MAX_TOTAL).run();
    if (saved.meta.changes === 0) {
      await deleteFiles(env, slot, version);
      return fail(507, "Photo storage is full (8 GB). Remove a photo first.");
    }
  } catch (error) {
    await deleteFiles(env, slot, version);
    throw error;
  }
  if (old) await deleteFiles(env, slot, old.version);
  return Response.json({ slot, version, bytes } satisfies PhotoRow);
}

export async function DELETE(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;
  const slot = new URL(request.url).searchParams.get("slot") ?? "";
  const old = await findPhoto(env, slot);
  if (!old) return fail(404, "There is no photo there.");
  await env.DB.prepare("DELETE FROM photos WHERE slot = ? AND version = ?").bind(slot, old.version).run();
  await deleteFiles(env, slot, old.version);
  return Response.json({ slot });
}
