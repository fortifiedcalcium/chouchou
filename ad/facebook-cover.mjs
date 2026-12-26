// Makes the cover photo of the Facebook Page: `node ad/facebook-cover.mjs` saves ad/facebook-cover.png.
// A phone shows all of it (16:9). A computer shows only the middle 312 of its 461 rows, and the profile picture covers the
// bottom left corner, so everything that matters stays in the middle. No photos of members.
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
@font-face { font-family: Fig; font-weight: 300 900; src: url("${file("node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2")}"); }
* { box-sizing: border-box; margin: 0; }
body { --mascot-edge: #00401e; --yellow: #fff200; --pink: #ff9acb; --green: #00a14b; --bunny: #ffddea; --ink: #00401e; position: relative; width: 820px; height: 461px; overflow: hidden; background: #8cc8ff; color: #00401e; font: 700 23px/1.3 Fig; text-align: center; }
.logo { position: absolute; left: 225px; top: 106px; width: 370px; } p { position: absolute; left: 0; right: 0; top: 240px; } p + p { top: 312px; font-size: 19px; font-weight: 600; }
.art, .bit { position: absolute; overflow: visible; } .art svg { display: block; width: 100%; height: auto; overflow: visible; } .eyes-open, .eyes-asleep { display: none; }
</style><img class="logo" src="${file("public/logo.svg")}"><p>Meet every member<br>and collect your favorites.</p><p>mychouchou.pages.dev</p>
${at(animals[0], 54, 100, 98, -8)}${at(animals[1], 142, 204, 88, 7)}${at(animals[2], 588, 226, 88, -7)}${at(animals[3], 696, 250, 88, 9)}${at(star, 652, 92, 122, 8)}
${sparkles([[28, 206, 24, 10, "#ffffff"], [182, 128, 20, -10, "#fff200"], [610, 122, 18, 12, "#ffffff"], [782, 190, 20, -8, "#ff9acb"], [96, 40, 26, 14, "#fff200"], [300, 34, 20, -10, "#ffffff"], [530, 40, 24, 8, "#ff9acb"], [740, 28, 26, -12, "#ffffff"], [262, 404, 22, 12, "#ff9acb"], [440, 396, 26, -8, "#fff200"], [610, 412, 20, 10, "#ffffff"], [752, 394, 26, 12, "#fff200"], [70, 396, 24, -8, "#ffffff"]])}</html>`);
const cover = await browser.newPage({ viewport: { width: 820, height: 461 }, deviceScaleFactor: 2 });
await cover.goto(pathToFileURL(`${temp}/cover.html`).href);
await cover.evaluate(() => document.fonts.ready);
await cover.waitForTimeout(400);
await cover.screenshot({ path: `${root}ad/facebook-cover.png` });
await browser.close();
