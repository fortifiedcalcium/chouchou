import { fail } from "./admin";
import { isWebp, MAX_TOTAL } from "./photo-rules";
import { USED } from "./photo-store";
import { isPostId, MAX_TRIES, MAX_WAITING, planProblem, POST_BYTES, postKey, type Post } from "./post-rules";

// Server side of planned posts. Whoever calls this has checked who is asking.
const COLUMNS = "id, caption, facebook, instagram, due_at, problem, tries";
const WAITS = "(facebook = 'wait' OR instagram = 'wait')";
const fresh = (data: unknown) => Response.json(data, { headers: { "Cache-Control": "no-store" } });

/** Everything that waits, soonest first, then the last ones that went out. */
export async function listPosts(env: CloudflareEnv) {
  const [waiting, done] = await env.DB.batch<Post>([
    env.DB.prepare(`SELECT ${COLUMNS} FROM posts WHERE ${WAITS} ORDER BY due_at`),
    env.DB.prepare(`SELECT ${COLUMNS} FROM posts WHERE NOT ${WAITS} ORDER BY due_at DESC LIMIT 30`),
  ]);
  return fresh({ posts: [...waiting.results, ...done.results] });
}

export async function planPost(env: CloudflareEnv, request: Request) {
  if (Number(request.headers.get("content-length") ?? Infinity) > POST_BYTES + 50_000) return fail(413, "That picture is too large.");
  const form = await request.formData().catch(() => null);
  const caption = form?.get("caption"), file = form?.get("picture");
  if (typeof caption !== "string" || !(file instanceof Blob)) return fail(400, "Please choose a picture.");
  const now = Math.floor(Date.now() / 1000);
  // No date means as soon as possible.
  const plan = { caption: caption.replace(/\r\n/g, "\n").trim(), facebook: form!.get("facebook") === "yes", instagram: form!.get("instagram") === "yes", dueAt: form!.has("dueAt") ? Number(form!.get("dueAt")) : now };
  const problem = planProblem(plan, now);
  if (problem) return fail(400, problem);
  if (file.size > POST_BYTES) return fail(413, "That picture is too large.");
  const data = new Uint8Array(await file.arrayBuffer());
  if (!isWebp(data)) return fail(415, "Only WebP pictures can be stored.");

  const id = crypto.randomUUID();
  try {
    await env.PHOTOS.put(postKey(id), data, { httpMetadata: { contentType: "image/webp" } });
    const saved = await env.DB.prepare(
      `INSERT INTO posts (id, caption, facebook, instagram, due_at, bytes)
       SELECT ?1, ?2, ?3, ?4, ?5, ?6 WHERE ${USED} + ?6 <= ?7 AND (SELECT COUNT(*) FROM posts WHERE ${WAITS}) < ?8`,
    ).bind(id, plan.caption, plan.facebook ? "wait" : "off", plan.instagram ? "wait" : "off", plan.dueAt, data.length, MAX_TOTAL, MAX_WAITING).run();
    if (saved.meta.changes === 0) {
      await env.PHOTOS.delete([postKey(id)]);
      return fail(507, `Photo storage is full, or ${MAX_WAITING} posts are waiting already.`);
    }
  } catch (error) {
    await env.PHOTOS.delete([postKey(id)]);
    throw error;
  }
  return listPosts(env);
}

/** { id, do }: "again" lets a post that stopped try once more, "remove" takes it off the list with its picture. What is already on Facebook or Instagram stays there. */
export async function changePost(env: CloudflareEnv, request: Request) {
  const body = (await request.json().catch(() => null)) as { id?: unknown; do?: unknown } | null;
  if (!isPostId(body?.id) || (body.do !== "again" && body.do !== "remove")) return fail(400, "That could not be saved.");
  if (body.do === "again") await env.DB.prepare("UPDATE posts SET tries = 0, problem = '' WHERE id = ?").bind(body.id).run();
  else {
    await env.DB.prepare("DELETE FROM posts WHERE id = ?").bind(body.id).run();
    await env.PHOTOS.delete([postKey(body.id)]);
  }
  return listPosts(env);
}

export async function postPicture(env: CloudflareEnv, id: string | null) {
  const picture = isPostId(id) ? await env.PHOTOS.get(postKey(id)) : null;
  if (!picture) return fail(404, "That picture is gone.");
  return new Response(picture.body as ReadableStream, { headers: { "Content-Type": "image/webp", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
}

/** For the posting job: what should go out now. */
export async function duePosts(env: CloudflareEnv) {
  const { results } = await env.DB.prepare(`SELECT ${COLUMNS} FROM posts WHERE ${WAITS} AND due_at <= unixepoch() AND tries < ${MAX_TRIES} ORDER BY due_at LIMIT 10`).all<Post>();
  return fresh({ posts: results });
}

/** From the posting job: { id, up: ["facebook"], problem: "" } after each post. */
export async function noteResult(env: CloudflareEnv, request: Request) {
  const body = (await request.json().catch(() => null)) as { id?: unknown; up?: unknown; problem?: unknown } | null;
  if (!isPostId(body?.id) || !Array.isArray(body.up) || typeof body.problem !== "string") return fail(400, "That could not be saved.");
  const up = (place: string) => ((body.up as unknown[]).includes(place) ? 1 : 0);
  await env.DB.prepare(
    `UPDATE posts SET facebook = CASE WHEN ?2 = 1 AND facebook = 'wait' THEN 'up' ELSE facebook END, instagram = CASE WHEN ?3 = 1 AND instagram = 'wait' THEN 'up' ELSE instagram END,
     problem = ?4, tries = tries + (?4 <> '') WHERE id = ?1`,
  ).bind(body.id, up("facebook"), up("instagram"), body.problem.slice(0, 400)).run();
  return fresh({ id: body.id });
}
