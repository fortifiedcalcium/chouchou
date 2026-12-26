// Posts a greeting to the Facebook Page and Instagram for everyone whose birthday is next, at 11 at night in the Philippines,
// the night before. GitHub runs it every day (.github/workflows/birthdays.yml). The poster is made from the live site at that moment and is not saved anywhere here.
//   node ad/post-birthdays.mjs --try 2026-12-29   makes the pictures and shows the captions, posts nothing
//   node ad/post-birthdays.mjs --check            looks whether the key works, posts nothing
//   node ad/post-birthdays.mjs                    posts what is due. Safe to run again: it skips what is already up.
// The key is the secret META_TOKEN. It is sent only to Meta and never printed.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { readFile, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { setTimeout } from "node:timers/promises";
import { groups } from "../src/lib/data.ts";
import { greetingAt, greetingDay } from "../src/lib/greeting-time.ts";
import { alreadyUp, birthdaysOn, captions } from "./birthday-words.mjs";
import { connect, hasKey, toFacebook, toInstagram } from "./meta.mjs";

const mode = process.argv[2] ?? "post";
const root = new URL("..", import.meta.url);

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

const day = mode === "--try" ? process.argv[3] : greetingDay(Date.now());
const people = birthdaysOn(groups, day);
const turn = Math.floor(Date.parse(day) / 86_400_000);
console.log(`${day}: ${people.length ? people.map((p) => `${p.name} (${p.group})`).join(", ") : "no birthdays"}`);

if (mode === "--try") {
  for (const [i, person] of people.entries()) {
    const words = captions(person, turn + i);
    console.log(`\n--- Facebook\n${words.facebook}\n\n--- Instagram\n${words.instagram}\n\nPicture: ${Math.round((await poster(person)).size / 1024)} KB`);
  }
} else if (!hasKey) {
  console.log("META_TOKEN is not set yet, so nothing is posted.");
  if (mode === "--check") process.exitCode = 1;
} else if (people.length || mode === "--check") {
  const { page, facebook, instagram } = await connect();
  if (mode === "post") for (const [i, person] of people.entries()) {
    const words = captions(person, turn + i);
    const alt = `Birthday poster for ${person.name} of ${person.group}`;
    const todo = [
      ["Facebook", facebook, (picture) => toFacebook(page, picture, words.facebook, alt)],
      ["Instagram", instagram, (picture) => toInstagram(page, picture, words.instagram, alt)],
    ].filter(([where, posts]) => { const up = alreadyUp(posts, person, Date.now()); if (up) console.log(`${person.name}: already on ${where}.`); return !up; });
    if (!todo.length) continue;
    // One place failing never stops the other, or the next person. The run still ends as failed, so GitHub tells the owner.
    try {
      const picture = await poster(person);
      const early = greetingAt(day) - Date.now();
      if (early > 0) { console.log(`Waiting ${Math.ceil(early / 60_000)} minutes, until 11 at night in the Philippines.`); await setTimeout(early); }
      for (const [where, , send] of todo) {
        try { await send(picture); console.log(`${person.name}: posted on ${where}.`); } catch (e) { process.exitCode = 1; console.error(`${person.name}: not on ${where}. ${e.message}`); }
      }
    } catch (e) { process.exitCode = 1; console.error(`${person.name}: ${e.message}`); }
  }
}
