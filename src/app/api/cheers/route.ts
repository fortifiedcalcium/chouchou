import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getUser, getWriter, reply } from "@/lib/auth";
import { cheersFor, type Cheer, type Cheers } from "@/lib/cheer-rules";
import { everyone, memberId } from "@/lib/data";

export const dynamic = "force-dynamic";

const findMember = (id: unknown) => everyone.find(({ group, member }) => memberId(group, member) === id)?.member;
const today = () => new Date().toISOString().slice(0, 10);

/** Totals, and the animals of the latest fans. Nobody's nickname or link is part of this. */
async function load(env: CloudflareEnv, member: string, userId: string | undefined): Promise<Cheers> {
  const [totals, animals, mine] = await env.DB.batch<{ cheer: Cheer; total: number; animal: string }>([
    env.DB.prepare("SELECT cheer, total FROM cheer_counts WHERE member_id = ? AND total > 0").bind(member),
    env.DB.prepare("SELECT f.animal FROM (SELECT user_id, created_at FROM cheers WHERE member_id = ? ORDER BY created_at DESC LIMIT 12) c JOIN fans f ON f.user_id = c.user_id ORDER BY c.created_at DESC").bind(member),
    env.DB.prepare("SELECT cheer FROM cheers WHERE user_id = ? AND member_id = ? AND day = ?").bind(userId ?? "", member, today()),
  ]);
  return { totals: Object.fromEntries(totals.results.map((r) => [r.cheer, r.total])), animals: animals.results.map((r) => r.animal), mine: mine.results.at(0)?.cheer ?? null };
}

export async function GET(request: Request) {
  const { env } = getCloudflareContext();
  const id = new URL(request.url).searchParams.get("member") ?? "";
  if (!findMember(id)) return reply({ error: "No such member." }, 404);
  return reply(await load(env, id, (await getUser(request))?.id));
}

/** { member, cheer }. One a day for each member: a second one replaces the first, and null takes it back. */
export async function POST(request: Request) {
  const { env } = getCloudflareContext();
  const user = await getWriter(request, env);
  if (user instanceof Response) return user;
  const body = (await request.json().catch(() => null)) as { member?: unknown; cheer?: unknown } | null;
  const member = findMember(body?.member);
  const cheer = member && cheersFor(member.born, Date.now()).find((c) => c === body?.cheer);
  if (!member || (!cheer && body?.cheer !== null)) return reply({ error: "That could not be saved." }, 400);
  const id = body!.member as string;
  await (cheer
    ? env.DB.prepare("INSERT INTO cheers (user_id, member_id, day, cheer) VALUES (?, ?, ?, ?) ON CONFLICT (user_id, member_id, day) DO UPDATE SET cheer = excluded.cheer").bind(user.id, id, today(), cheer)
    : env.DB.prepare("DELETE FROM cheers WHERE user_id = ? AND member_id = ? AND day = ?").bind(user.id, id, today())
  ).run();
  return reply(await load(env, id, user.id));
}
