import { getCloudflareContext } from "@opennextjs/cloudflare";
import { fail, refuse } from "@/lib/admin";
import { readChange } from "@/lib/changes";
import { saveEdit } from "@/lib/fact-store";
import { langOf, LOCKED } from "@/lib/fact-edits";
import { deleteWaiting, readWaiting, storePhoto } from "@/lib/photo-store";
import { aboutOfSlot } from "@/lib/page-rules";
import { helped } from "@/lib/thanks";
import { isSlot } from "@/lib/team-rules";

export const dynamic = "force-dynamic";

const NOT_STORED = { headers: { "Cache-Control": "no-store" } };

/** What contributors sent and nobody has answered, oldest first. */
export async function GET(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;
  const { results } = await env.DB.prepare(
    `SELECT s.id, s.kind, s.about, s.text, s.source, s.state, s.sent_at AS sentAt, u.email
     FROM suggestions s JOIN "user" u ON u.id = s.user_id WHERE s.state = 'waiting' ORDER BY s.sent_at LIMIT 200`,
  ).all();
  return Response.json({ suggestions: results }, NOT_STORED);
}

/** { id, use }. Using a photo or a change to a fact puts it on the site. Anything else is only marked. */
export async function POST(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;
  const body = (await request.json().catch(() => null)) as { id?: unknown; use?: unknown } | null;
  if (typeof body?.id !== "string" || typeof body.use !== "boolean") return fail(400, "That could not be saved.");
  const found = await env.DB.prepare("SELECT id, kind, about, text, user_id FROM suggestions WHERE id = ? AND state = 'waiting'").bind(body.id).first<{ id: string; kind: string; about: string; text: string; user_id: string }>();
  if (!found) return fail(404, "That one was already answered.");
  if (found.kind === "photo" && body.use) {
    const files = await readWaiting(env, found.id);
    if (!files || !isSlot(found.about)) return fail(404, "That photo is gone.");
    const saved = await storePhoto(env, found.about, files);
    if ("error" in saved) return fail(saved.status, saved.error);
  }
  const change = found.kind === "photo" || !body.use ? null : readChange(found.text);
  if (change && !LOCKED.includes(change.en)) {
    const problem = await saveEdit(env, { ...change, about: found.about, lang: langOf(change.page) });
    if (problem) return problem;
  }
  const page = found.kind === "photo" ? aboutOfSlot(found.about) : found.about;
  await env.DB.batch([
    env.DB.prepare("UPDATE suggestions SET state = ?, bytes = 0 WHERE id = ?").bind(body.use ? "used" : "no", found.id),
    ...(body.use && page ? [helped(env, found.user_id, page)] : []),
  ]);
  if (found.kind === "photo") await deleteWaiting(env, [found.id]);
  return Response.json({ id: found.id }, NOT_STORED);
}
