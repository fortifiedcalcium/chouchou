import { getCloudflareContext } from "@opennextjs/cloudflare";
import { refuse } from "@/lib/admin";
import { changePost, listPosts, planPost } from "@/lib/post-store";

export const dynamic = "force-dynamic";

/** Planned posts, and the last ones that went out. */
export async function GET(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;
  return listPosts(env);
}

/** A form plans a post. JSON changes one that is on the list. */
export async function POST(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;
  return request.headers.get("content-type")?.startsWith("application/json") ? changePost(env, request) : planPost(env, request);
}
