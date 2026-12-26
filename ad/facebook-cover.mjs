// Makes the cover photo of the Facebook Page: `node ad/facebook-cover.mjs` saves ad/facebook-cover.png.
// A phone shows all of it (16:9). A computer shows only about the middle 303 of its 461 rows. The profile picture covers
// the bottom, in the center (from row 242) or on the left, so the logo stays above it. No words: the Page shows the tagline itself.
// No photos of members.
import { writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { browser, file, open, root, sparkles, temp } from "./poster-parts.mjs";

const page = await open("/groups/bts/rm");
await page.waitForSelector(".member-tabs a svg");
const animals = await page.evaluate(() => {
  const seen = new Map();
  for (const s of document.querySelectorAll(".member-tabs a svg")) { const kind = /animal-([a-z]+)/.exec(s.getAttribute("class"))[1]; if (!seen.has(kind)) seen.set(kind, s.outerHTML); }
  return [...seen.values()].slice(0, 4);
});
const sheet = await open("/stickers/izna", { follows: [], stickers: ["mai", "jeemin", "koko", "sarang", "jungeun", "saebi"].map((m) => `izna/${m}`), votes: {}, reminders: [], fromAccount: false });
await sheet.waitForSelector("svg.mascot");
await sheet.waitForTimeout(3000);
const star = await sheet.evaluate(() => document.querySelector("svg.mascot").outerHTML);

const at = (art, x, y, width, turn) => `<div class="art" style="left:${x}px;top:${y}px;width:${width}px;transform:rotate(${turn}deg)">${art}</div>`;
await writeFile(`${temp}/cover.html`, `<!doctype html><html lang="en"><meta charset="utf-8"><style>
* { box-sizing: border-box; margin: 0; }
body { --mascot-edge: #00401e; --yellow: #fff200; --pink: #ff9acb; --green: #00a14b; --bunny: #ffddea; --ink: #00401e; position: relative; width: 820px; height: 461px; overflow: hidden; background: #8cc8ff; }
.logo { position: absolute; left: 195px; top: 92px; width: 430px; }
.art, .bit { position: absolute; overflow: visible; } .art svg { display: block; width: 100%; height: auto; overflow: visible; } .eyes-open, .eyes-asleep { display: none; }
</style><img class="logo" src="${file("public/logo.svg")}">
${at(animals[0], 50, 98, 100, -8)}${at(animals[1], 142, 222, 92, 7)}${at(animals[2], 588, 228, 92, -7)}${at(animals[3], 700, 250, 92, 9)}${at(star, 658, 92, 122, 8)}
${sparkles([[28, 206, 24, 10, "#ffffff"], [166, 96, 20, -10, "#fff200"], [276, 296, 24, 12, "#ffffff"], [536, 330, 22, 10, "#fff200"], [782, 190, 20, -8, "#ff9acb"], [96, 40, 26, 14, "#fff200"], [300, 34, 20, -10, "#ffffff"], [530, 40, 24, 8, "#ff9acb"], [740, 28, 26, -12, "#ffffff"], [262, 404, 22, 12, "#ff9acb"], [440, 396, 26, -8, "#fff200"], [610, 412, 20, 10, "#ffffff"], [752, 394, 26, 12, "#fff200"], [70, 396, 24, -8, "#ffffff"]])}</html>`);
const cover = await browser.newPage({ viewport: { width: 820, height: 461 }, deviceScaleFactor: 2 });
await cover.goto(pathToFileURL(`${temp}/cover.html`).href);
await cover.waitForTimeout(400);
await cover.screenshot({ path: `${root}ad/facebook-cover.png` });
await browser.close();
