// Posts a greeting to the Facebook Page and Instagram for everyone whose birthday is today. GitHub runs it every morning
// (.github/workflows/birthdays.yml). The poster is made from the live site at that moment and is not saved anywhere here.
//   node ad/post-birthdays.mjs --try 2026-12-29   makes the pictures and shows the captions, posts nothing
//   node ad/post-birthdays.mjs --check            looks whether the key works, posts nothing
//   node ad/post-birthdays.mjs                    posts for today. Safe to run again: it skips what is already up.
// The key is the secret META_TOKEN. It is sent only to Meta and never printed.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { readFile, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { groups } from "../src/lib/data.ts";
import { alreadyUp, birthdaysOn, captions } from "./birthday-words.mjs";

const PAGE = "Chouchou", INSTAGRAM = "mychouchou.fans"; // It posts to these two and nowhere else.
const GRAPH = process.env.GRAPH ?? "https://graph.facebook.com/v26.0";
let token = process.env.META_TOKEN;
const mode = process.argv[2] ?? "post";
const root = new URL("..", import.meta.url);

async function meta(path, body) {
  const response = await fetch(`${GRAPH}/${path}`, { method: body ? "POST" : "GET", body, headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(60_000) });
  const answer = await response.json().catch(() => ({}));
  if (!response.ok || answer.error) throw new Error(`Meta said no (${answer.error?.code ?? response.status}): ${answer.error?.message ?? "no reason given"}`);
  return answer;
}
const form = (fields) => { const f = new FormData(); for (const [k, v] of Object.entries(fields)) f.append(k, v, ...(v instanceof Blob ? ["birthday.jpg"] : [])); return f; };

/** The poster as a JPEG of 1440 by 1800, because Instagram takes no PNG. With the photo, or with only the animal if there is none. */
async function poster({ id }) {
  for (const extra of [["--photo"], []]) {
    const file = new URL(`ad/birthday-${id.replace("/", "-")}${extra.length ? "-photo" : ""}.png`, root);
    await rm(file, { force: true });
    spawnSync(process.execPath, ["ad/birthday-poster.mjs", id, ...extra], { cwd: root, stdio: "inherit", timeout: 120_000, env: { ...process.env, META_TOKEN: "" } });
    if (!existsSync(file)) continue;
    const { chromium } = createRequire(import.meta.url)("playwright");
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1440, height: 1800 } });
    await page.setContent(`<body style="margin:0"><img style="display:block;width:1440px" src="data:image/png;base64,${(await readFile(file)).toString("base64")}">`);
    await page.waitForFunction(() => document.images[0].complete && document.images[0].naturalWidth > 0);
    const picture = await page.screenshot({ type: "jpeg", quality: 90, ...(mode === "--try" && { path: file.pathname.replace(/\.png$/, ".jpg") }) });
    await browser.close();
    return new Blob([picture], { type: "image/jpeg" });
  }
  throw new Error("The poster could not be made.");
}

async function toInstagram(page, person, picture, caption) {
  // Instagram fetches the picture from an address. A hidden copy on the Page gives one, and Facebook clears it away after a day.
  const { id } = await meta(`${page.id}/photos`, form({ source: picture, published: "false", temporary: "true" }));
  const { images } = await meta(`${id}?fields=images`);
  const { source } = images.filter((i) => i.width <= 1440).sort((a, b) => b.width - a.width)[0];
  const post = await meta(`${page.instagram}/media`, form({ image_url: source, caption, alt_text: `Birthday poster for ${person.name} of ${person.group}` }));
  for (let i = 0; ; i++) {
    const { status_code: status } = await meta(`${post.id}?fields=status_code`);
    if (status === "FINISHED") break;
    if (status === "ERROR" || status === "EXPIRED" || i > 20) throw new Error(`Instagram could not read the picture (${status}).`);
    await new Promise((ok) => setTimeout(ok, 3000));
  }
  await meta(`${page.instagram}/media_publish`, form({ creation_id: post.id }));
}

const today = mode === "--try" ? process.argv[3] : new Date().toISOString().slice(0, 10);
const people = birthdaysOn(groups, today);
const turn = Math.floor(Date.parse(today) / 86_400_000);
console.log(`${today}: ${people.length ? people.map((p) => `${p.name} (${p.group})`).join(", ") : "no birthdays"}`);

if (mode === "--try") {
  for (const [i, person] of people.entries()) {
    const words = captions(person, turn + i);
    console.log(`\n--- Facebook\n${words.facebook}\n\n--- Instagram\n${words.instagram}\n\nPicture: ${Math.round((await poster(person)).size / 1024)} KB`);
  }
} else if (!token) {
  console.log("META_TOKEN is not set yet, so nothing is posted.");
  if (mode === "--check") process.exitCode = 1;
} else if (people.length || mode === "--check") {
  // A key made for the whole business opens each Page with a key of its own. A key of the Page itself has no list of Pages.
  const pages = await meta("me/accounts?fields=name,access_token&limit=100").catch((e) => { if (/\((190|102)\)/.test(e.message)) throw e; return { data: [] }; });
  token = pages.data.find((p) => p.name === PAGE)?.access_token ?? token;
  const { id, name, instagram_business_account: linked } = await meta("me?fields=id,name,instagram_business_account{id,username}");
  // The logs on GitHub are public, so they never name another account.
  if (name !== PAGE || linked?.username !== INSTAGRAM) throw new Error(`The key is ${name === PAGE ? "for the right Page, but" : "not for the Chouchou Page, or"} ${linked ? "another Instagram account is" : "no Instagram account is"} connected to it. Nothing was posted.`);
  const page = { id, instagram: linked.id };
  const [facebook, instagram] = await Promise.all([meta(`${id}/published_posts?fields=message,created_time&limit=25`), meta(`${linked.id}/media?fields=caption,timestamp&limit=25`)]);
  console.log(`Connected to the ${name} Page and @${linked.username}.`);
  if (mode === "post") for (const [i, person] of people.entries()) {
    const words = captions(person, turn + i);
    const todo = [
      ["Facebook", facebook.data, (picture) => meta(`${id}/photos`, form({ source: picture, message: words.facebook, alt_text_custom: `Birthday poster for ${person.name} of ${person.group}` }))],
      ["Instagram", instagram.data, (picture) => toInstagram(page, person, picture, words.instagram)],
    ].filter(([where, posts]) => { const up = alreadyUp(posts, person, Date.now()); if (up) console.log(`${person.name}: already on ${where}.`); return !up; });
    if (!todo.length) continue;
    // One place failing never stops the other, or the next person. The run still ends as failed, so GitHub tells the owner.
    try {
      const picture = await poster(person);
      for (const [where, , send] of todo) {
        try { await send(picture); console.log(`${person.name}: posted on ${where}.`); } catch (e) { process.exitCode = 1; console.error(`${person.name}: not on ${where}. ${e.message}`); }
      }
    } catch (e) { process.exitCode = 1; console.error(`${person.name}: ${e.message}`); }
  }
}
