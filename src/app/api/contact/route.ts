import { getCloudflareContext } from "@opennextjs/cloudflare";
import { refuseOtherSites, reply } from "@/lib/auth";
import { cleanMessage, MOST } from "@/lib/contact-rules";

export const dynamic = "force-dynamic";

/** { kind, card, text, email } for the owner. The only address that takes something from people without an account. It keeps no name, account or IP address. */
export async function POST(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = refuseOtherSites(request, env);
  if (refusal) return refusal;
  if (Number(request.headers.get("content-length") ?? Infinity) > MOST.bytes) return reply({ error: "That message is too long." }, 413);
  const body = (await request.json().catch(() => null)) as { website?: unknown } | null;
  if (body?.website) return reply({ ok: true }); // People never see this field. Programs that fill in everything do.
  const message = cleanMessage(body);
  if (!message) return reply({ error: "That could not be saved." }, 400);
  if ("problem" in message) return reply(message, 422);
  const { meta } = await env.DB.prepare(
    `INSERT INTO messages (id, kind, card, text, email) SELECT ?1, ?2, ?3, ?4, ?5
     WHERE (SELECT COUNT(*) FROM messages WHERE done = 0) < ?6 AND (SELECT COUNT(*) FROM messages WHERE sent_at > unixepoch() - 86400) < ?7`,
  ).bind(crypto.randomUUID(), message.kind, message.card, message.text, message.email, MOST.waiting, MOST.aDay).run();
  return meta.changes ? reply({ ok: true }) : reply({ error: "Too many messages today." }, 429);
}
