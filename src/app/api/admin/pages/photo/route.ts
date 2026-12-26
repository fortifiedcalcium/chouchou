import { getCloudflareContext } from "@opennextjs/cloudflare";
import { refuse } from "@/lib/admin";
import { addPagePhoto, getPagePhoto } from "@/lib/page-store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;
  return getPagePhoto(env, request, null);
}

export async function POST(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;
  return addPagePhoto(env, request, null);
}
