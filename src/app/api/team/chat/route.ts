import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getUser, getWriter, reply } from "@/lib/auth";
import { readChat, writeChat } from "@/lib/chat";
import { roleOf } from "@/lib/team";

export const dynamic = "force-dynamic";

const NOT_YOURS = { error: "This is not part of your role." };

/** The team chat, for moderators and contributors. */
export async function GET(request: Request) {
  const { env } = getCloudflareContext();
  const user = await getUser(request);
  if (!user) return reply({ error: "Please sign in." }, 401);
  const role = await roleOf(env, user.id);
  if (!role) return reply(NOT_YOURS, 403);
  return readChat(env, request, user.id);
}

export async function POST(request: Request) {
  const { env } = getCloudflareContext();
  const user = await getWriter(request, env);
  if (user instanceof Response) return user;
  const role = await roleOf(env, user.id);
  if (!role) return reply(NOT_YOURS, 403);
  return writeChat(env, request, user.id, role);
}
