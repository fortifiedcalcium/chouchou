import { getCloudflareContext } from "@opennextjs/cloudflare";
import { refuseOthers } from "@/lib/github-job";
import { duePosts, noteResult, postPicture } from "@/lib/post-store";

export const dynamic = "force-dynamic";

/** For the posting job on GitHub only: what should go out now, or one picture with ?id=. */
export async function GET(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuseOthers(request, env);
  if (refusal) return refusal;
  const id = new URL(request.url).searchParams.get("id");
  return id === null ? duePosts(env) : postPicture(env, id);
}

/** For the posting job on GitHub only: how it went. */
export async function POST(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuseOthers(request, env);
  if (refusal) return refusal;
  return noteResult(env, request);
}
