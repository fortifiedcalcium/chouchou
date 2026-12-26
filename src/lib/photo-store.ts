import { isWebp, MAX_BYTES, MAX_TOTAL, photoKey, SIZES, START, type PhotoRow, type Size } from "./photo-rules";

// Server side of photo files, for the owner's uploads and for photos contributors send.
export type PhotoFile = { size: Size; data: Uint8Array<ArrayBuffer> };
type Refusal = { status: number; error: string };

export const TOO_LARGE = SIZES.reduce((sum, s) => sum + MAX_BYTES[s], 10_000);
const bytesOf = (files: PhotoFile[]) => files.reduce((sum, f) => sum + f.data.length, 0);
export const waitingKey = (id: string, size: Size) => `waiting/${id}-${size}.webp`;
export const deleteWaiting = (env: CloudflareEnv, ids: string[]) => (ids.length ? env.PHOTOS.delete(ids.flatMap((id) => SIZES.map((s) => waitingKey(id, s)))) : undefined);
export const deleteFiles = (env: CloudflareEnv, slot: string, version: string) => env.PHOTOS.delete(SIZES.map((s) => photoKey(slot, version, s)));
export const findPhoto = (env: CloudflareEnv, slot: string) => env.DB.prepare("SELECT slot, version, bytes, place, zoom FROM photos WHERE slot = ?").bind(slot).first<PhotoRow>();
export const put = (env: CloudflareEnv, files: PhotoFile[], key: (size: Size) => string) => Promise.all(files.map((f) => env.PHOTOS.put(key(f.size), f.data, { httpMetadata: { contentType: "image/webp" } })));

/** Bytes in use, for SQL: photos on the site, waiting suggestions and photos in drafts. */
export const USED = ["photos", "suggestions", "page_photos"].map((t) => `(SELECT COALESCE(SUM(bytes), 0) FROM ${t})`).join(" + ");

/** Both sizes from a form, checked by their own bytes. */
export async function readPhoto(form: FormData | null): Promise<PhotoFile[] | Refusal> {
  const files: PhotoFile[] = [];
  for (const size of SIZES) {
    const file = form?.get(String(size));
    if (!(file instanceof Blob)) return { status: 400, error: `The ${size}px photo is missing.` };
    if (file.size > MAX_BYTES[size]) return { status: 413, error: "That photo is too large." };
    const data = new Uint8Array(await file.arrayBuffer());
    if (!isWebp(data)) return { status: 415, error: "Only WebP photos can be stored." };
    files.push({ size, data });
  }
  return files;
}

/** Puts a photo on the site, in place of the one there. */
export async function storePhoto(env: CloudflareEnv, slot: string, files: PhotoFile[]): Promise<PhotoRow | Refusal> {
  const bytes = bytesOf(files);
  const version = crypto.randomUUID();
  // A new picture starts in the usual place: the old one's spot would not fit it.
  const place = `${START.x} ${START.y}`;
  const old = await findPhoto(env, slot);
  try {
    await put(env, files, (size) => photoKey(slot, version, size));
    // The storage limit is checked inside the write itself, so two uploads at once cannot both slip under it.
    const saved = await env.DB.prepare(
      `INSERT INTO photos (slot, version, bytes, place, zoom)
       SELECT ?1, ?2, ?3, ?5, ?6 WHERE ${USED} - (SELECT COALESCE(SUM(bytes), 0) FROM photos WHERE slot = ?1) + ?3 <= ?4
       ON CONFLICT (slot) DO UPDATE SET version = excluded.version, bytes = excluded.bytes, place = excluded.place, zoom = excluded.zoom, updated_at = CURRENT_TIMESTAMP`,
    ).bind(slot, version, bytes, MAX_TOTAL, place, START.zoom).run();
    if (saved.meta.changes === 0) {
      await deleteFiles(env, slot, version);
      return { status: 507, error: "Photo storage is full (8 GB). Remove a photo first." };
    }
  } catch (error) {
    await deleteFiles(env, slot, version);
    throw error;
  }
  if (old) await deleteFiles(env, slot, old.version);
  return { slot, version, bytes, place, zoom: START.zoom };
}

/** Keeps a contributor's photo out of sight until the owner looks at it. False when they have too many waiting or storage is full. */
export async function storeWaiting(env: CloudflareEnv, userId: string, slot: string, text: string, files: PhotoFile[], most: number) {
  const id = crypto.randomUUID();
  try {
    await put(env, files, (size) => waitingKey(id, size));
    const saved = await env.DB.prepare(
      `INSERT INTO suggestions (id, user_id, kind, about, text, bytes)
       SELECT ?1, ?2, 'photo', ?3, ?4, ?5 WHERE (SELECT COUNT(*) FROM suggestions WHERE user_id = ?2 AND state = 'waiting') < ?6
         AND ${USED} + ?5 <= ?7`,
    ).bind(id, userId, slot, text, bytesOf(files), most, MAX_TOTAL).run();
    if (saved.meta.changes === 0) await deleteWaiting(env, [id]);
    return saved.meta.changes > 0;
  } catch (error) {
    await deleteWaiting(env, [id]);
    throw error;
  }
}

export async function readWaiting(env: CloudflareEnv, id: string): Promise<PhotoFile[] | null> {
  const files = await Promise.all(SIZES.map(async (size) => ({ size, file: await env.PHOTOS.get(waitingKey(id, size)) })));
  return files.every((f) => f.file) ? Promise.all(files.map(async ({ size, file }) => ({ size, data: new Uint8Array(await new Response(file!.body as ReadableStream).arrayBuffer()) }))) : null;
}
