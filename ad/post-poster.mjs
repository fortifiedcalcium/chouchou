// Posts one poster to the Facebook Page and Instagram. Started by hand on GitHub (.github/workflows/poster.yml), when the owner asks.
//   node ad/post-poster.mjs xonara --try   makes the picture and shows the captions, posts nothing
//   node ad/post-poster.mjs xonara         posts "say hello" to that group. Safe to run again: it skips a place where it is up already.
//   node ad/post-poster.mjs contributors   posts the one that asks for contributors
//   node ad/post-poster.mjs contributors-january   the same with a New Year first line, on January 2, 2027 at 7 in the evening in the Philippines (.github/workflows/contributors-january.yml)
//   node ad/post-poster.mjs new-year       waits for midnight in the Philippines, then posts the New Year greeting (.github/workflows/new-year.yml)
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { setTimeout } from "node:timers/promises";
import { groups } from "../src/lib/data.ts";
import { instagramTags } from "../src/lib/social.ts";
import { connect, toFacebook, toInstagram } from "./meta.mjs";

const root = new URL("..", import.meta.url);
const what = process.argv[2];
const tag = (words) => `#${words.replace(/[^\p{L}\p{N}]/gu, "")}`;

/** What to make and what to say. The first line of a caption also tells whether the post is up already. */
function plan() {
  if (what === "contributors" || what === "contributors-january") {
    if (!readFileSync(new URL("src/lib/apply-rules.ts", root), "utf8").includes("APPLICATIONS_OPEN = true")) throw new Error("Applications are closed.");
    const january = what === "contributors-january";
    const first = `${january ? "New year, new team? " : ""}Chouchou is looking for contributors! ⭐`;
    const line = "Know your favorite groups by heart? Volunteer with us: share photos you may use, add facts, translate, or spot mistakes. For fans who are 18 or older.";
    const steps = (link) => `How to join:\n1️⃣ ${link}\n2️⃣ Sign in with Google\n3️⃣ Choose Contributor and fill in the short form\n4️⃣ Check your email, and your spam folder, for an answer in 1 to 3 days`;
    return {
      script: ["ad/contributor-poster.mjs"], file: "chouchou-contributor-poster", first, ...(january && { at: Date.parse("2027-01-02T19:00:00+08:00") }),
      facebook: `${first}\n\n${line}\n\n${steps("Open https://mychouchou.pages.dev/apply")}\n\n#Chouchou #GirlGroups #BoyGroups`,
      instagram: `${first}\n\n${line}\n\n${steps("Open the link in bio and go to Join the team")}\n\n#Chouchou #GirlGroups #BoyGroups`,
      alt: "Poster: contributors wanted. How to join: open mychouchou.pages.dev/apply, sign in with Google, fill in the short form and check your email. For fans who are 18 or older.",
    };
  }
  if (what === "new-year") {
    const first = "Happy New Year from all of us at Chouchou! 🎉";
    const caption = `${first}\n\nThank you for spending the last days of 2026 with us. Here's to more stickers, more birthdays and more time with your favorites in 2027. 💖\n\nWho will be your first sticker of the year?\n\nmychouchou.pages.dev\n\n#HappyNewYear #NewYear2027 #GirlGroups #BoyGroups #Chouchou`;
    return {
      script: ["ad/new-year-poster.mjs"], file: "new-year-2027", first, facebook: caption, instagram: caption, at: Date.parse("2027-01-01T00:00:00+08:00"),
      alt: "New Year poster in bright color tiles: Happy 2027 New Year, with a smiling star, a bear, a chick, a bunny and a cat",
    };
  }
  const group = groups.find((g) => g.slug === what);
  if (!group) throw new Error("There is no such poster.");
  const names = group.members.map((m) => m.name);
  const fans = /fans are called ([^.]+)\./.exec(group.about)?.[1];
  const first = `Say hello to ${group.name}! Their page is now on Chouchou ⭐`;
  const line = `Meet ${names.slice(0, -1).join(", ")} and ${names.at(-1)}, collect their stickers and vote for your favorite.`;
  const tags = [group.name, ...(fans ? [fans] : [])].map(tag).join(" ");
  return {
    script: ["ad/new-group-poster.mjs", group.slug, "--photo"], file: `new-group-${group.slug}-photo`, first,
    facebook: `${first}\n\n${line}\nhttps://mychouchou.pages.dev/groups/${group.slug}\n\n${tags}`,
    instagram: `${first}\n\n${line} Link in bio!\n\n${instagramTags(group.slug, group.members.map((m) => m.slug))}\n\n${tags} #Chouchou`,
    alt: `Poster: say hello to ${group.name}, with ${names.join(", ")}`,
  };
}
const { script, file: name, first, facebook, instagram, alt, at } = plan();

const file = new URL(`ad/${name}.png`, root);
const made = spawnSync(process.execPath, script, { cwd: root, stdio: "inherit", timeout: 180_000, env: { ...process.env, META_TOKEN: "" } });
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
} else if (at && Date.now() > at + 86_400_000) {
  console.log("Its day has passed. Nothing was posted.");
} else if (at && at - Date.now() > 6 * 3_600_000) {
  await connect(); // Shows that the key works.
  console.log(`Ready, but it is too early: it goes up at ${new Date(at).toISOString()}. Nothing was posted.`);
} else {
  if (at > Date.now()) { console.log(`Waiting ${Math.ceil((at - Date.now()) / 60_000)} minutes.`); await setTimeout(at - Date.now()); }
  const { page: to, ...posts } = await connect();
  const blob = new Blob([picture], { type: "image/jpeg" });
  for (const [where, up, send] of [["Facebook", posts.facebook, () => toFacebook(to, blob, facebook, alt)], ["Instagram", posts.instagram, () => toInstagram(to, blob, instagram, alt)]]) {
    if (up.some((p) => (p.message ?? p.caption ?? "").startsWith(first))) { console.log(`Already on ${where}.`); continue; }
    try { await send(); console.log(`Posted on ${where}.`); } catch (e) { process.exitCode = 1; console.error(`Not on ${where}. ${e.message}`); }
  }
}
