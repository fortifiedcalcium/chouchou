import { getCloudflareContext } from "@opennextjs/cloudflare";
import { refuse } from "@/lib/admin";
import { postPicture } from "@/lib/post-store";

export const dynamic = "force-dynamic";

/** The picture of a planned post, with ?id=. */
export async function GET(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;
  return postPicture(env, new URL(request.url).searchParams.get("id"));
}
