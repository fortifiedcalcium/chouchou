// Posts the "say hello" poster of one group to the Facebook Page and Instagram. Started by hand on GitHub (.github/workflows/new-group.yml), when the owner asks.
//   node ad/post-new-group.mjs xonara --try   makes the picture and shows the captions, posts nothing
//   node ad/post-new-group.mjs xonara         posts them. Safe to run again: it skips a place where the group is up already.
import { spawnSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { groups } from "../src/lib/data.ts";
import { connect, toFacebook, toInstagram } from "./meta.mjs";

const root = new URL("..", import.meta.url);
const group = groups.find((g) => g.slug === process.argv[2]);
if (!group) throw new Error("There is no such group.");
const names = group.members.map((m) => m.name);
const fans = /fans are called ([^.]+)\./.exec(group.about)?.[1];
const tag = (words) => `#${words.replace(/[^\p{L}\p{N}]/gu, "")}`;
// The first line also tells whether the post is up already.
const first = `Say hello to ${group.name}! Their page is now on Chouchou ⭐`;
const line = `Meet ${names.slice(0, -1).join(", ")} and ${names.at(-1)}, collect their stickers and vote for your favorite.`;
const tags = [group.name, ...(fans ? [fans] : [])].map(tag).join(" ");
const facebook = `${first}\n\n${line}\nhttps://mychouchou.pages.dev/groups/${group.slug}\n\n${tags}`;
const instagram = `${first}\n\n${line} Link in bio!\n\n${tags} #Chouchou`;
const alt = `Poster: say hello to ${group.name}, with ${names.join(", ")}`;

const file = new URL(`ad/new-group-${group.slug}-photo.png`, root);
const made = spawnSync(process.execPath, ["ad/new-group-poster.mjs", group.slug, "--photo"], { cwd: root, stdio: "inherit", timeout: 180_000, env: { ...process.env, META_TOKEN: "" } });
if (made.status !== 0) throw new Error("The poster could not be made.");
// Instagram takes no PNG.
const browser = await createRequire(import.meta.url)("playwright").chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1800 } });
await page.setContent(`<body style="margin:0"><img style="display:block;width:1440px" src="data:image/png;base64,${(await readFile(file)).toString("base64")}">`);
await page.waitForFunction(() => document.images[0].complete && document.images[0].naturalWidth > 0);
const picture = await page.screenshot({ type: "jpeg", quality: 90 });
await browser.close();

if (process.argv[3] === "--try") {
  await writeFile(new URL(file.href.replace(/\.png$/, ".jpg")), picture);
  console.log(`--- Facebook\n${facebook}\n\n--- Instagram\n${instagram}\n\nPicture: ${Math.round(picture.length / 1024)} KB`);
} else {
  const { page: to, ...posts } = await connect();
  const blob = new Blob([picture], { type: "image/jpeg" });
  for (const [where, up, send] of [["Facebook", posts.facebook, () => toFacebook(to, blob, facebook, alt)], ["Instagram", posts.instagram, () => toInstagram(to, blob, instagram, alt)]]) {
    if (up.some((p) => (p.message ?? p.caption ?? "").startsWith(first))) { console.log(`Already on ${where}.`); continue; }
    try { await send(); console.log(`Posted on ${where}.`); } catch (e) { process.exitCode = 1; console.error(`Not on ${where}. ${e.message}`); }
  }
}
