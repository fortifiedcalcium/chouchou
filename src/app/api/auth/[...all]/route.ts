import { getAuth } from "@/lib/auth";

const handle = (request: Request) => getAuth()?.handler(request) ?? Response.json({ error: "Sign-in is not set up yet." }, { status: 503 });

export { handle as GET, handle as POST };
