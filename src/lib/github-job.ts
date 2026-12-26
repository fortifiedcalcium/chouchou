import { fail } from "./admin";

// GitHub signs a short note for each job it runs. Checking it lets our own posting job in without a password to keep anywhere.
const ISSUER = "https://token.actions.githubusercontent.com";
const REPO_ID = "1511054029"; // fortifiedcalcium/chouchou. The number stays the same, and nobody else can take it.
const JOB = "fortifiedcalcium/chouchou/.github/workflows/posts.yml@refs/heads/main";

type Key = JsonWebKey & { kid?: string };
const bytes = (text: string) => Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const json = (part: string) => JSON.parse(new TextDecoder().decode(bytes(part))) as Record<string, unknown>;

/** True only for the posting job on the main branch of our own repo, with a note made for this site that is still fresh. */
export async function isOurJob(note: string, keys: Key[], site: string, now: number): Promise<boolean> {
  try {
    const [head, body, signature, more] = note.split(".");
    const { alg, kid } = json(head);
    const key = keys.find((k) => k.kid === kid && k.kty === "RSA");
    if (alg !== "RS256" || !kid || !key || more !== undefined) return false;
    const rsa = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" };
    const open = await crypto.subtle.importKey("jwk", { kty: "RSA", n: key.n, e: key.e }, rsa, false, ["verify"]);
    if (!(await crypto.subtle.verify(rsa, open, bytes(signature), new TextEncoder().encode(`${head}.${body}`)))) return false;
    const c = json(body);
    return c.iss === ISSUER && c.aud === site && c.repository_id === REPO_ID && c.ref === "refs/heads/main" && c.workflow_ref === JOB
      && ["schedule", "workflow_dispatch"].includes(c.event_name as string)
      && typeof c.exp === "number" && c.exp > now && typeof c.nbf === "number" && c.nbf <= now + 60;
  } catch {
    return false;
  }
}

/** Returns a refusal, or null when the request comes from our posting job. Every handler under /api/posts must call it first. */
export async function refuseOthers(request: Request, env: CloudflareEnv) {
  const note = /^Bearer (\S{100,6000})$/.exec(request.headers.get("authorization") ?? "")?.[1];
  if (!note) return fail(401, "Not allowed.");
  const answer = await fetch(`${ISSUER}/.well-known/jwks`, { signal: AbortSignal.timeout(10_000) }).catch(() => null);
  if (!answer?.ok) return fail(503, "Please try again later.");
  const { keys } = (await answer.json()) as { keys: Key[] };
  return (await isOurJob(note, keys, env.SITE_URL, Date.now() / 1000)) ? null : fail(401, "Not allowed.");
}
