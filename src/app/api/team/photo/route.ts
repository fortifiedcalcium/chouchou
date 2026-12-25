import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getWriter, reply } from "@/lib/auth";
import { readPhoto, storeWaiting, TOO_LARGE } from "@/lib/photo-store";
import { roleOf } from "@/lib/team";
import { cleanText, isSlot, MOST_WAITING } from "@/lib/team-rules";

export const dynamic = "force-dynamic";

/** A form with slot, text (whose photo it is), allowed = yes, and both sizes. It waits for the owner. */
export async function POST(request: Request) {
  const { env } = getCloudflareContext();
  const user = await getWriter(request, env);
  if (user instanceof Response) return user;
  if ((await roleOf(env, user.id)) !== "contributor") return reply({ error: "This is not part of your role." }, 403);
  if (Number(request.headers.get("content-length") ?? Infinity) > TOO_LARGE + 10_000) return reply({ error: "That photo is too large." }, 413);
  const form = await request.formData().catch(() => null);
  const slot = form?.get("slot");
  const text = cleanText(form?.get("text"));
  if (!isSlot(slot) || !text || form?.get("allowed") !== "yes") return reply({ error: "That could not be saved." }, 400);
  const files = await readPhoto(form);
  if ("error" in files) return reply({ error: files.error }, files.status);
  return (await storeWaiting(env, user.id, slot, text, files, MOST_WAITING)) ? reply({ sent: true }) : reply({ error: "Too many are waiting." }, 429);
}
