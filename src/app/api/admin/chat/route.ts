import { getCloudflareContext } from "@opennextjs/cloudflare";
import { refuse } from "@/lib/admin";
import { readChat, writeChat } from "@/lib/chat";

export const dynamic = "force-dynamic";

/** The team chat, for the owner. */
export async function GET(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;
  return readChat(env, request, null);
}

export async function POST(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;
  return writeChat(env, request, null, "owner");
}
