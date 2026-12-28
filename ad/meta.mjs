// Talks to Meta for the automatic posts (post-birthdays.mjs, post-pubmats.mjs, post-poster.mjs and post-video.mjs). The key is sent only to Meta and never printed.
const NEEDS = ["pages_show_list", "pages_read_engagement", "pages_manage_posts", "instagram_basic", "instagram_content_publish", "business_management"];
const PAGE = "Chouchou", INSTAGRAM = "mychouchou.fans"; // It posts to these two and nowhere else.
const GRAPH = process.env.GRAPH ?? "https://graph.facebook.com/v26.0";
let token = process.env.META_TOKEN;
export const hasKey = Boolean(token);
export async function meta(path, body, wait = 60_000) {
  const response = await fetch(`${GRAPH}/${path}`, { method: body ? "POST" : "GET", body, headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(wait) });
  const answer = await response.json().catch(() => ({}));
  if (!response.ok || answer.error) throw new Error(`Meta said no (${answer.error?.code ?? response.status}): ${answer.error?.message ?? "no reason given"}`);
  return answer;
}
export const form = (fields) => { const f = new FormData(); for (const [k, v] of Object.entries(fields)) f.append(k, v, ...(v instanceof Blob ? [v.type === "video/mp4" ? "video.mp4" : "picture.jpg"] : [])); return f; };

export const toFacebook = (page, picture, message, alt) => meta(`${page.id}/photos`, form({ source: picture, message, ...(alt && { alt_text_custom: alt }) }));

export async function toInstagram(page, picture, caption, alt) {
  // Instagram fetches the picture from an address. A hidden copy on the Page gives one, and Facebook clears it away after a day.
  const { id } = await meta(`${page.id}/photos`, form({ source: picture, published: "false", temporary: "true" }));
  const { images } = await meta(`${id}?fields=images`);
  const { source } = images.filter((i) => i.width <= 1440).sort((a, b) => b.width - a.width)[0];
  const post = await meta(`${page.instagram}/media`, form({ image_url: source, caption, ...(alt && { alt_text: alt }) }));
  await publish(page, post.id, 20, 3000);
}

/** Waits until Instagram has read the file, then puts it up. */
async function publish(page, id, tries, gap) {
  for (let i = 0; ; i++) {
    const { status_code: status } = await meta(`${id}?fields=status_code`);
    if (status === "FINISHED") break;
    if (status === "ERROR" || status === "EXPIRED" || i > tries) throw new Error(`Instagram could not read the file (${status}).`);
    await new Promise((ok) => setTimeout(ok, gap));
  }
  // Instagram can say it is ready and still refuse for a while (9007, "Media ID is not available", 2026-12-28). Nothing is up then, so asking again is safe. After any other error it is not.
  for (let i = 1; ; i++) {
    try { return await meta(`${page.instagram}/media_publish`, form({ creation_id: id })); } catch (e) { if (!/\(9007\)/.test(e.message) || i >= 12) throw e; }
    await new Promise((ok) => setTimeout(ok, gap * 2));
  }
}

export const videoToFacebook = (page, video, description) => meta(`${page.id}/videos`, form({ source: video, description }), 300_000);

/** A reel. `cover` is the moment, in milliseconds, that shows before it plays. */
export async function videoToInstagram(page, video, caption, cover) {
  const { id } = await meta(`${page.instagram}/media`, form({ media_type: "REELS", upload_type: "resumable", share_to_feed: "true", thumb_offset: String(cover), caption }));
  const sent = await fetch(`${process.env.UPLOAD ?? "https://rupload.facebook.com/ig-api-upload"}/${GRAPH.split("/").at(-1)}/${id}`, { method: "POST", body: video, headers: { Authorization: `OAuth ${token}`, offset: "0", file_size: String(video.size) }, signal: AbortSignal.timeout(300_000) });
  if (!sent.ok) throw new Error(`Instagram did not take the video (${sent.status}).`);
  await publish(page, id, 120, 5000);
}

/** Opens the Page and its Instagram account, with their latest posts. Stops if the key is for any other. */
export async function connect() {
  // A key made for the whole business opens each Page with a key of its own. A key of the Page itself has no list of Pages.
  const pages = await meta("me/accounts?fields=name,access_token&limit=100").catch((e) => { if (/\((190|102)\)/.test(e.message)) throw e; return { data: [] }; });
  // Only the names of permissions are shown, never anything about an account.
  const given = await meta("me/permissions").then((a) => a.data.filter((x) => x.status === "granted").map((x) => x.permission), () => null);
  const missing = given ? NEEDS.filter((x) => !given.includes(x)) : [];
  console.log(given ? `Permissions missing from the key: ${missing.join(", ") || "none"}.` : "The permissions of the key could not be read.");
  const whole = token;
  token = pages.data.find((p) => p.name === PAGE)?.access_token ?? token;
  const { id, name, link, instagram_business_account: linked } = await meta("me?fields=id,name,link,instagram_business_account{id,username}");
  if (!linked) {
    // Helps to see which setting is missing: each line says only yes or no.
    const sees = (field, key) => { const own = token; token = key; return meta(`${id}?fields=${field}{id}`).then((a) => (a[field] ? "yes" : "no"), (e) => `no (${/\((\d+)\)/.exec(e.message)?.[1] ?? "error"})`).finally(() => { token = own; }); };
    console.log(`Instagram seen with the whole key: ${await sees("instagram_business_account", whole)}. Linked in the Page settings: ${await sees("connected_instagram_account", token)}.`);
  }
  // The logs on GitHub are public, so they never name another account.
  if (name !== PAGE || linked?.username !== INSTAGRAM) throw new Error(`The key is ${name === PAGE ? "for the right Page, but" : "not for the Chouchou Page, or"} ${linked ? "another Instagram account is" : "no Instagram account is"} connected to it. Nothing was posted.`);
  const page = { id, instagram: linked.id };
  const [facebook, instagram] = await Promise.all([meta(`${id}/published_posts?fields=message,created_time&limit=25`), meta(`${linked.id}/media?fields=caption,timestamp&limit=25`)]);
  console.log(`Connected to the ${name} Page (${link}) and @${linked.username}.`);
  return { page, facebook: facebook.data, instagram: instagram.data };
}
