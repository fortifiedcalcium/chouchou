import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getUser, getWriter, reply } from "@/lib/auth";
import { addPagePhoto, getPagePhoto } from "@/lib/page-store";
import { roleOf } from "@/lib/team";

export const dynamic = "force-dynamic";

const NOT_YOURS = { error: "This is not part of your role." };

export async function GET(request: Request) {
  const { env } = getCloudflareContext();
  const user = await getUser(request);
  if (!user) return reply({ error: "Please sign in." }, 401);
  if ((await roleOf(env, user.id)) !== "contributor") return reply(NOT_YOURS, 403);
  return getPagePhoto(env, request, user.id);
}

export async function POST(request: Request) {
  const { env } = getCloudflareContext();
  const user = await getWriter(request, env);
  if (user instanceof Response) return user;
  if ((await roleOf(env, user.id)) !== "contributor") return reply(NOT_YOURS, 403);
  return addPagePhoto(env, request, user.id);
}
