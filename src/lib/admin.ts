export const fail = (status: number, error: string) => Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

async function sameText(a: string, b: string) {
  const hash = async (s: string) => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
  const [x, y] = await Promise.all([hash(a), hash(b)]);
  let difference = 0;
  x.forEach((byte, i) => { difference |= byte ^ y[i]; });
  return difference === 0;
}

/** Returns a refusal, or null when the request carries the right key. Every handler under /api/admin must call it first. */
export async function refuse(request: Request, env: CloudflareEnv) {
  if (!env.ADMIN_KEY) return fail(503, "This page is off: the ADMIN_KEY secret is not set.");
  return (await sameText(request.headers.get("x-admin-key") ?? "", env.ADMIN_KEY)) ? null : fail(401, "That key is not right.");
}
