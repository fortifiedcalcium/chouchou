import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getUser, getWriter, reply } from "@/lib/auth";
import { changeWork, getWork } from "@/lib/page-store";
import { roleOf } from "@/lib/team";

export const dynamic = "force-dynamic";

const NOT_YOURS = { error: "This is not part of your role." };

/** A contributor's own drafts, and what is on the site. */
export async function GET(request: Request) {
  const { env } = getCloudflareContext();
  const user = await getUser(request);
  if (!user) return reply({ error: "Please sign in." }, 401);
  if ((await roleOf(env, user.id)) !== "contributor") return reply(NOT_YOURS, 403);
  return getWork(env, request, user.id);
}

/** Saves a draft or hands it to the owner. Only the owner can put it on the site. */
export async function POST(request: Request) {
  const { env } = getCloudflareContext();
  const user = await getWriter(request, env);
  if (user instanceof Response) return user;
  if ((await roleOf(env, user.id)) !== "contributor") return reply(NOT_YOURS, 403);
  return changeWork(env, request, user.id);
}
