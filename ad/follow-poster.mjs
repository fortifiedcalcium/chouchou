// Says Chouchou is on Facebook and Instagram, in the style of the birthday posters: `node ad/follow-poster.mjs` saves ad/follow-us.png.
// The star and animals come from the live site. No photos of members, and plain drawings of what each place is, not their logos.
import { readFile } from "node:fs/promises";
import { open, plain, root, save, SCALLOP_200, sparkles } from "./poster-parts.mjs";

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

// The Instagram drawing is the site's own icon. The Facebook one is drawn to match it.
const camera = /instagram: <>(.+?)<\/>,/.exec(await readFile(`${root}src/components/ui.tsx`, "utf8"))[1];
const f = '<path d="M16.500 3.500h-1.500a4 4 0 0 0-4 4V21M7 12h8"/>';
const at = (art, x, y, width, turn) => `<div class="art" style="left:${x}px;top:${y}px;width:${width}px;transform:rotate(${turn}deg)">${art}</div>`;
const card = (icon, color, place, name) => `<div class="card"><div class="seal"><svg viewBox="-4 -4 208 208"><path d="${SCALLOP_200}" fill="${color}"/></svg><svg class="icon" viewBox="0 0 24 24">${icon}</svg></div><div><span>${place}</span><b>${name}</b></div></div>`;

await save("follow-us", {
  background: "#8cc8ff",
  headline: ["COME", "FOLLOW US!"],
  about: ["Birthday greetings, new groups and more", "mychouchou.pages.dev"],
  style: `${plain} h1 { margin-top: 42px; font-size: 122px; line-height: 140px; }
.about { margin-top: 26px; } .more { bottom: 96px; }
.art { position: absolute; } .art svg { display: block; width: 100%; height: auto; overflow: visible; } .eyes-open, .eyes-asleep { display: none; }
.cards { position: absolute; left: 110px; right: 110px; top: 640px; display: grid; gap: 40px; }
.card { position: relative; display: flex; align-items: center; gap: 32px; height: 212px; padding: 0 44px 0 34px; border-radius: 106px; background: #fff; border-bottom: 10px solid #5b9fdc; text-align: left; }
.card span { display: block; font-size: 32px; font-weight: 600; line-height: 1.2; } .card b { display: block; margin-top: 4px; font: 400 52px/1.15 Dela; letter-spacing: -0.03em; white-space: nowrap; }
.seal { position: relative; flex: none; width: 144px; height: 144px; } .seal svg { position: absolute; inset: 0; width: 100%; height: 100%; } .seal .icon { inset: 34px; width: 76px; height: 76px; fill: none; stroke: #00401e; stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; overflow: visible; }`,
  picture: `${sparkles([[150, 262, 56, 12, "#fff200"], [874, 256, 52, -10, "#ffffff"], [40, 590, 38, -14, "#ffffff"], [1004, 590, 38, 14, "#ffffff"], [38, 870, 38, 10, "#fff200"], [1004, 870, 36, -8, "#ff9acb"], [62, 150, 38, 8, "#ff9acb"], [980, 140, 38, -12, "#fff200"], [190, 1218, 34, 8, "#ff9acb"], [858, 1224, 34, -10, "#fff200"]])}
<div class="cards">${card(f, "#ff9acb", "Facebook", "Chouchou")}${card(camera, "#fff200", "Instagram", "@mychouchou.fans")}</div>
${at(star, 790, 536, 184, 8)}${at(animals[0], 60, 1128, 124, -8)}${at(animals[1], 900, 1136, 120, 8)}`,
  features: [],
});
