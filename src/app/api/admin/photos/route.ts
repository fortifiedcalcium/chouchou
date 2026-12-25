import { getCloudflareContext } from "@opennextjs/cloudflare";
import { fail, refuse } from "@/lib/admin";
import { photoSlots } from "@/lib/data";
import { cleanSpot, type PhotoRow } from "@/lib/photo-rules";
import { deleteFiles, findPhoto, readPhoto, storePhoto, TOO_LARGE } from "@/lib/photo-store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;
  const { results } = await env.DB.prepare("SELECT slot, version, bytes, place, zoom FROM photos").all<PhotoRow>();
  return Response.json({ photos: results }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;

  if (Number(request.headers.get("content-length") ?? Infinity) > TOO_LARGE) return fail(413, "That photo is too large.");
  const form = await request.formData().catch(() => null);
  const slot = form?.get("slot");
  if (typeof slot !== "string" || !photoSlots.some((p) => p.slot === slot)) return fail(400, "That is not a photo space on the site.");
  const files = await readPhoto(form);
  if ("error" in files) return fail(files.status, files.error);
  const saved = await storePhoto(env, slot, files);
  return "error" in saved ? fail(saved.status, saved.error) : Response.json(saved);
}

/** Moves or zooms a photo inside its frame. Naming the version keeps an old page from moving a newer photo. */
export async function PATCH(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;
  const body = (await request.json().catch(() => null)) as { slot?: unknown; version?: unknown; spot?: unknown } | null;
  const spot = cleanSpot(body?.spot);
  if (typeof body?.slot !== "string" || typeof body.version !== "string" || !spot) return fail(400, "That is not a place for a photo.");
  const row = await env.DB.prepare("UPDATE photos SET place = ?, zoom = ? WHERE slot = ? AND version = ? RETURNING slot, version, bytes, place, zoom")
    .bind(`${spot.x} ${spot.y}`, spot.zoom, body.slot, body.version).first<PhotoRow>();
  return row ? Response.json(row) : fail(409, "That photo has changed. Open this page again.");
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
