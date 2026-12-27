import { getCloudflareContext } from "@opennextjs/cloudflare";
import { fail, refuse } from "@/lib/admin";
import type { SentMessage } from "@/lib/contact-rules";

export const dynamic = "force-dynamic";

async function load(env: CloudflareEnv) {
  const { results } = await env.DB.prepare(
    "SELECT m.id, m.kind, m.card, m.text, m.email, m.done, m.sent_at AS sentAt, f.nickname FROM messages m LEFT JOIN fans f ON m.card <> '' AND f.code = m.card ORDER BY m.sent_at DESC",
  ).all<Omit<SentMessage, "done"> & { done: number }>();
  return Response.json({ messages: results.map((m) => ({ ...m, done: m.done === 1 })) }, { headers: { "Cache-Control": "no-store" } });
}

/** Everything people wrote on the Contact page, newest first. */
export async function GET(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;
  return load(env);
}

/** { id, done } sorts a message, { id, remove: true } deletes it for good. */
export async function POST(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;
  const body = (await request.json().catch(() => null)) as { id?: unknown; done?: unknown; remove?: unknown } | null;
  if (typeof body?.id !== "string" || (typeof body.done !== "boolean" && body.remove !== true)) return fail(400, "That could not be saved.");
  if (body.remove === true) await env.DB.prepare("DELETE FROM messages WHERE id = ?").bind(body.id).run();
  else await env.DB.prepare("UPDATE messages SET done = ? WHERE id = ?").bind(body.done ? 1 : 0, body.id).run();
  return load(env);
}
