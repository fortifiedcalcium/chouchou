// Used in place of src/lib/auth.ts by tests/routes.test.ts only: a test says who is signed in, everything else is the real thing.
import { refuseOtherSites, reply } from "../../src/lib/auth";

export { refuseOtherSites, reply };
export const signedIn: { id: string | null } = { id: null };
export const getUser = async () => (signedIn.id ? { id: signedIn.id } : null);
export const getWriter = async (request: Request, env: CloudflareEnv) => refuseOtherSites(request, env) ?? (await getUser()) ?? reply({ error: "Please sign in again." }, 401);
