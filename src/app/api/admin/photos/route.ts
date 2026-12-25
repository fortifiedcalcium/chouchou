import { getCloudflareContext } from "@opennextjs/cloudflare";
import { fail, refuse } from "@/lib/admin";
import { photoSlots } from "@/lib/data";
import type { PhotoRow } from "@/lib/photo-rules";
import { deleteFiles, findPhoto, readPhoto, storePhoto, TOO_LARGE } from "@/lib/photo-store";

export const dynamic = "force-dynamic";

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

  if (Number(request.headers.get("content-length") ?? Infinity) > TOO_LARGE) return fail(413, "That photo is too large.");
  const form = await request.formData().catch(() => null);
  const slot = form?.get("slot");
  if (typeof slot !== "string" || !photoSlots.some((p) => p.slot === slot)) return fail(400, "That is not a photo space on the site.");
  const files = await readPhoto(form);
  if ("error" in files) return fail(files.status, files.error);
  const saved = await storePhoto(env, slot, files);
  return "error" in saved ? fail(saved.status, saved.error) : Response.json(saved);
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
