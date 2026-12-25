import { getCloudflareContext } from "@opennextjs/cloudflare";
import { APPLICATIONS_OPEN, cleanApplication } from "@/lib/apply-rules";
import { getUser, getWriter, reply } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Your own application, or null. */
export async function GET(request: Request) {
  const { env } = getCloudflareContext();
  const user = await getUser(request);
  if (!user) return reply({ error: "Please sign in." }, 401);
  const row = await env.DB.prepare("SELECT role, helps, languages, why FROM applications WHERE user_id = ?").bind(user.id).first<Record<"role" | "helps" | "languages" | "why", string>>();
  return reply({ application: row && { ...row, helps: JSON.parse(row.helps), languages: JSON.parse(row.languages) } });
}

/** { role, helps, languages, why, adult: true }. Sending again replaces the first one. */
export async function POST(request: Request) {
  const { env } = getCloudflareContext();
  const user = await getWriter(request, env);
  if (user instanceof Response) return user;
  if (!APPLICATIONS_OPEN) return reply({ error: "Applications are closed." }, 403);
  const body = (await request.json().catch(() => null)) as { adult?: unknown } | null;
  const application = cleanApplication(body);
  if (!application || body?.adult !== true) return reply({ error: "That could not be saved." }, 400);
  await env.DB.prepare(
    `INSERT INTO applications (user_id, role, helps, languages, why) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT (user_id) DO UPDATE SET role = excluded.role, helps = excluded.helps, languages = excluded.languages, why = excluded.why, mark = 'new', sent_at = unixepoch()`,
  ).bind(user.id, application.role, JSON.stringify(application.helps), JSON.stringify(application.languages), application.why).run();
  return reply({ application });
}

/** Takes your application back. */
export async function DELETE(request: Request) {
  const { env } = getCloudflareContext();
  const user = await getWriter(request, env);
  if (user instanceof Response) return user;
  await env.DB.prepare("DELETE FROM applications WHERE user_id = ?").bind(user.id).run();
  return reply({ application: null });
}
