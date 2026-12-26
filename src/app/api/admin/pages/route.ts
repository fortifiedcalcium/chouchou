import { getCloudflareContext } from "@opennextjs/cloudflare";
import { refuse } from "@/lib/admin";
import { changeWork, getWork } from "@/lib/page-store";

export const dynamic = "force-dynamic";

/** The owner's own drafts, and what is on the site. */
export async function GET(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;
  return getWork(env, request, null);
}

/** Saves a draft, puts it on the site, or takes a page off it. */
export async function POST(request: Request) {
  const { env } = getCloudflareContext();
  const refusal = await refuse(request, env);
  if (refusal) return refusal;
  return changeWork(env, request, null);
}
