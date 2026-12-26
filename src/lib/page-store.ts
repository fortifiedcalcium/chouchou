import { reply } from "./auth";
import { deleteFiles, deleteWaiting, put, readPhoto, TOO_LARGE, USED, waitingKey } from "./photo-store";
import { albumSlot, cleanPage, isAbout, isPhotoId, LIMITS, newPhotos, pageProblem, withoutPhotos, type DraftRow, type PageContent, type PageWork, type SentPage } from "./page-rules";
import { helped } from "./thanks";
import { creditsFor } from "./milestone-rules";
import { MAX_TOTAL, photoKey, SIZES, START } from "./photo-rules";

// Server side of the page editor. `user` is a contributor, or null for the owner. Whoever calls this has checked which one it is.
type Who = string | null;
type Row = { id: string; about: string; user_id: Who; content: string; note: string; state: "draft" | "sent" | "no"; version: string };
const refused = () => reply({ error: "That could not be saved." }, 400);

const findDraft = (env: CloudflareEnv, about: string, user: Who) => env.DB.prepare("SELECT * FROM page_drafts WHERE about = ?1 AND COALESCE(user_id, '') = COALESCE(?2, '')").bind(about, user).first<Row>();

async function openPage(env: CloudflareEnv, about: string, user: Who): Promise<PageWork> {
  const [live, draft] = await Promise.all([
    env.DB.prepare("SELECT content, shown FROM pages WHERE about = ?").bind(about).first<{ content: string; shown: number }>(),
    findDraft(env, about, user),
  ]);
  return {
    // What the owner took off the site is not a contributor's to read.
    live: live && (live.shown || user === null) ? { content: JSON.parse(live.content), shown: live.shown === 1 } : null,
    draft: draft && { content: JSON.parse(draft.content), note: draft.note, state: draft.state },
  };
}

/** One page to work on with ?about=, or a list of this person's drafts. */
export async function getWork(env: CloudflareEnv, request: Request, user: Who) {
  const about = new URL(request.url).searchParams.get("about");
  if (about !== null) return isAbout(about) ? reply(await openPage(env, about, user)) : reply({ error: "There is no such page." }, 404);
  const { results } = await env.DB.prepare("SELECT about, state FROM page_drafts WHERE COALESCE(user_id, '') = COALESCE(?1, '') ORDER BY saved_at DESC").bind(user).all<DraftRow>();
  return reply({ drafts: results });
}

/** { about, do }: "save" keeps a draft, "send" hands it to the owner, "post" puts it on the site, "drop" throws it away. "hide" and "show" are for a page that was posted. */
export async function changeWork(env: CloudflareEnv, request: Request, user: Who) {
  if (Number(request.headers.get("content-length") ?? Infinity) > LIMITS.body) return reply({ error: "That is too long." }, 413);
  const body = (await request.json().catch(() => null)) as { about?: unknown; do?: unknown; content?: unknown; note?: unknown } | null;
  const about = body?.about;
  const what = body?.do;
  if (!isAbout(about) || !(["save", "drop", ...(user === null ? ["post", "hide", "show"] : ["send"])] as unknown[]).includes(what)) return refused();

  if (what === "hide" || what === "show") {
    await env.DB.prepare("UPDATE pages SET shown = ? WHERE about = ?").bind(what === "show" ? 1 : 0, about).run();
  } else if (what === "drop") {
    await dropDraft(env, about, user);
  } else {
    const content = cleanPage(body?.content);
    const note = typeof body?.note === "string" ? body.note.trim() : "";
    if (!content || note.length > LIMITS.note || (what !== "save" && pageProblem(content, user === null ? "owner" : "contributor", note))) return refused();
    // Only photos this person uploaded for this page.
    const wanted = newPhotos(about, content).map((p) => p.id);
    const { results: own } = await env.DB.prepare("SELECT id FROM page_photos WHERE about = ?1 AND COALESCE(user_id, '') = COALESCE(?2, '')").bind(about, user).all<{ id: string }>();
    if (new Set(wanted).size !== wanted.length || wanted.some((id) => !own.some((p) => p.id === id))) return refused();
    const unused = own.map((p) => p.id).filter((id) => !wanted.includes(id));
    const row: Row = { id: crypto.randomUUID(), about, user_id: user, content: JSON.stringify(content), note, state: what === "send" ? "sent" : "draft", version: crypto.randomUUID() };
    await env.DB.batch([
      env.DB.prepare(
        `INSERT INTO page_drafts (id, about, user_id, content, note, state, version) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
         ON CONFLICT (about, COALESCE(user_id, '')) DO UPDATE SET content = excluded.content, note = excluded.note, state = excluded.state, version = excluded.version, saved_at = unixepoch()`,
      ).bind(row.id, about, user, row.content, note, row.state, row.version),
      env.DB.prepare("DELETE FROM page_photos WHERE id IN (SELECT value FROM json_each(?))").bind(JSON.stringify(unused)),
    ]);
    await deleteWaiting(env, unused);
    if (what === "post" && !(await postDraft(env, row))) return reply({ error: "A photo in this draft is gone. Please choose it again." }, 409);
  }
  return reply(await openPage(env, about, user));
}

async function dropDraft(env: CloudflareEnv, about: string, user: Who) {
  const [gone] = await env.DB.batch<{ id: string }>([
    env.DB.prepare("DELETE FROM page_photos WHERE about = ?1 AND COALESCE(user_id, '') = COALESCE(?2, '') RETURNING id").bind(about, user),
    env.DB.prepare("DELETE FROM page_drafts WHERE about = ?1 AND COALESCE(user_id, '') = COALESCE(?2, '')").bind(about, user),
  ]);
  await deleteWaiting(env, gone.results.map((p) => p.id));
}

/** Puts a draft on the site: its photos first, then the words. False when a photo is missing, and then nothing changes. */
async function postDraft(env: CloudflareEnv, draft: Row) {
  const { about } = draft;
  const content = JSON.parse(draft.content) as PageContent;
  const photos = newPhotos(about, content);
  const live = await env.DB.prepare("SELECT content FROM pages WHERE about = ?").bind(about).first<{ content: string }>();
  const before = live && (JSON.parse(live.content) as PageContent);
  const removed = before ? before.albums.filter((a) => !content.albums.some((b) => b.id === a.id)).map((a) => albumSlot(about, a.id)) : [];
  const credits = draft.user_id === null ? [] : creditsFor(about, content, before);
  const { results: old } = await env.DB.prepare("SELECT slot, version FROM photos WHERE slot IN (SELECT value FROM json_each(?))").bind(JSON.stringify([...photos.map((p) => p.slot), ...removed])).all<{ slot: string; version: string }>();

  const copied: string[] = [];
  const undo = () => (copied.length ? env.PHOTOS.delete(copied) : undefined);
  try {
    for (const { slot, id } of photos) {
      const found = await Promise.all(SIZES.map(async (size) => {
        const file = await env.PHOTOS.get(waitingKey(id, size));
        if (!file) return false;
        const key = photoKey(slot, id, size);
        copied.push(key);
        await env.PHOTOS.put(key, new Uint8Array(await new Response(file.body as ReadableStream).arrayBuffer()), { httpMetadata: { contentType: "image/webp" } });
        return true;
      }));
      if (found.includes(false)) { await undo(); return false; }
    }
    await env.DB.batch([
      env.DB.prepare(
        `INSERT INTO photos (slot, version, bytes, place, zoom)
         SELECT json_extract(j.value, '$.slot'), p.id, p.bytes, ?2, ?3 FROM json_each(?1) j JOIN page_photos p ON p.id = json_extract(j.value, '$.id') WHERE true
         ON CONFLICT (slot) DO UPDATE SET version = excluded.version, bytes = excluded.bytes, place = excluded.place, zoom = excluded.zoom, updated_at = CURRENT_TIMESTAMP`,
      ).bind(JSON.stringify(photos), `${START.x} ${START.y}`, START.zoom),
      env.DB.prepare("DELETE FROM photos WHERE slot IN (SELECT value FROM json_each(?))").bind(JSON.stringify(removed)),
      env.DB.prepare("INSERT INTO pages (about, content) VALUES (?, ?) ON CONFLICT DO UPDATE SET content = excluded.content, shown = 1, posted_at = unixepoch()").bind(about, JSON.stringify(withoutPhotos(content))),
      env.DB.prepare(
        "INSERT OR IGNORE INTO page_credits (user_id, about, kind, item) SELECT ?1, json_extract(value, '$.about'), json_extract(value, '$.kind'), json_extract(value, '$.item') FROM json_each(?2) WHERE ?1 IS NOT NULL",
      ).bind(draft.user_id, JSON.stringify(credits)),
      helped(env, draft.user_id, about),
    ]);
  } catch (error) {
    await undo();
    throw error;
  }
  await dropDraft(env, about, draft.user_id);
  await Promise.all(old.map((p) => deleteFiles(env, p.slot, p.version)));
  return true;
}

/** Finished pages from contributors, oldest first. */
export async function sentPages(env: CloudflareEnv): Promise<SentPage[]> {
  const { results } = await env.DB.prepare(
    `SELECT d.id, d.about, d.version, d.note, d.content, p.content AS live, u.email
     FROM page_drafts d JOIN "user" u ON u.id = d.user_id LEFT JOIN pages p ON p.about = d.about WHERE d.state = 'sent' ORDER BY d.saved_at LIMIT 100`,
  ).all<Omit<SentPage, "content" | "live"> & { content: string; live: string | null }>();
  return results.map((r) => ({ ...r, content: JSON.parse(r.content), live: r.live ? JSON.parse(r.live) : null }));
}

/** The owner's answer to a contributor's page. The version makes sure it is the one they looked at. */
export async function answerPage(env: CloudflareEnv, id: string, version: string, use: boolean) {
  const draft = await env.DB.prepare("SELECT * FROM page_drafts WHERE id = ? AND version = ? AND state = 'sent' AND user_id IS NOT NULL").bind(id, version).first<Row>();
  if (!draft) return reply({ error: "This page was changed or answered. Open Suggestions again." }, 409);
  if (!use) await env.DB.prepare("UPDATE page_drafts SET state = 'no' WHERE id = ? AND version = ?").bind(id, version).run();
  else if (!(await postDraft(env, draft))) return reply({ error: "A photo in this page is gone." }, 409);
  return reply({ id });
}

/** A form with about and both sizes. The photo stays in the draft until the page is posted. */
export async function addPagePhoto(env: CloudflareEnv, request: Request, user: Who) {
  if (Number(request.headers.get("content-length") ?? Infinity) > TOO_LARGE + 10_000) return reply({ error: "That photo is too large." }, 413);
  const form = await request.formData().catch(() => null);
  const about = form?.get("about");
  if (!isAbout(about) || (user !== null && form?.get("allowed") !== "yes")) return refused();
  const files = await readPhoto(form);
  if ("error" in files) return reply({ error: files.error }, files.status);
  const id = crypto.randomUUID();
  try {
    await put(env, files, (size) => waitingKey(id, size));
    const saved = await env.DB.prepare(
      `INSERT INTO page_photos (id, about, user_id, bytes)
       SELECT ?1, ?2, ?3, ?4 WHERE ${USED} + ?4 <= ?5 AND (?3 IS NULL OR (SELECT COUNT(*) FROM page_photos WHERE user_id = ?3) < ?6)`,
    ).bind(id, about, user, files.reduce((sum, f) => sum + f.data.length, 0), MAX_TOTAL, LIMITS.photos).run();
    if (saved.meta.changes === 0) {
      await deleteWaiting(env, [id]);
      return reply({ error: user === null ? "Photo storage is full (8 GB). Remove a photo first." : "Too many are waiting." }, user === null ? 507 : 429);
    }
  } catch (error) {
    await deleteWaiting(env, [id]);
    throw error;
  }
  return reply({ id });
}

/** A photo in a draft: contributors get their own, the owner gets any. */
export async function getPagePhoto(env: CloudflareEnv, request: Request, user: Who) {
  const id = new URL(request.url).searchParams.get("id");
  const known = isPhotoId(id) && (await env.DB.prepare("SELECT 1 FROM page_photos WHERE id = ?1 AND (?2 IS NULL OR user_id = ?2)").bind(id, user).first());
  const photo = known ? await env.PHOTOS.get(waitingKey(id, 1200)) : null;
  if (!photo) return reply({ error: "That photo is gone." }, 404);
  return new Response(photo.body as ReadableStream, { headers: { "Content-Type": "image/webp", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
}
