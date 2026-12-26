// Makes the pictures on top of the welcome email (public/email), one for each role, in the style of the posters.
// Run `node ad/welcome-poster.mjs`. No photos of members, only the site's own star and animals.
import { mkdir, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { browser, file, open, root, temp } from "./poster-parts.mjs";

async function art() {
  // The star smiles once a sheet is complete.
  const page = await open("/stickers/izna", { follows: [], stickers: ["mai", "jeemin", "koko", "sarang", "jungeun", "saebi"].map((m) => `izna/${m}`), votes: {}, reminders: [], fromAccount: false });
  await page.waitForSelector("svg.mascot");
  await page.waitForTimeout(3000);
  const star = await page.evaluate(() => document.querySelector("svg.mascot").outerHTML);
  await page.goto(new URL("/groups/bts/rm", page.url()).href);
  await page.waitForSelector(".member-tabs svg");
  const animals = await page.evaluate(() => [...new Set([...document.querySelectorAll(".member-tabs svg")].map((s) => s.outerHTML))].slice(0, 4));
  return { star, animals };
}
const { star, animals } = await art();
const icon = (inside) => `<svg viewBox="0 0 24 24">${inside}</svg>`;
const icons = {
  camera: icon('<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.500"/>'),
  pencil: icon('<path d="M4 20l1-5L16 4l4 4L9 19zM13.500 6.500l4 4"/>'),
  music: icon('<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>'),
  shield: icon('<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8.500 12l2.500 2.500 4.500-5"/>'),
  chat: icon('<path d="M4 5h16v11H11l-5 4v-4H4z"/>'),
  heart: icon('<path d="M12 20C5 15 3 12 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 12 19 15 12 20z"/>'),
};
const posters = {
  contributor: { background: "#8cc8ff", line: "You are now a contributor.", jobs: [["pencil", "Write pages"], ["camera", "Add photos"], ["music", "List albums"]] },
  moderator: { background: "#ff9acb", line: "You are now a moderator.", jobs: [["shield", "Check names"], ["heart", "Keep it kind"], ["chat", "Team chat"]] },
};
await mkdir(`${root}public/email`, { recursive: true });
for (const [role, { background, line, jobs }] of Object.entries(posters)) {
  await writeFile(`${temp}/welcome.html`, `<!doctype html><html lang="en"><meta charset="utf-8"><style>
@font-face { font-family: Dela; src: url("${file("node_modules/@fontsource/dela-gothic-one/files/dela-gothic-one-latin-400-normal.woff2")}"); }
@font-face { font-family: Fig; font-weight: 300 900; src: url("${file("node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2")}"); }
* { box-sizing: border-box; margin: 0; }
body { --mascot-edge: #00401e; --yellow: #fff200; --pink: #ff9acb; --green: #00a14b; --bunny: #ffddea; --ink: #00401e; position: relative; width: 600px; height: 520px; overflow: hidden; background: ${background}; color: #00401e; font: 600 20px/1.3 Fig; text-align: center; }
.logo { display: block; width: 150px; margin: 24px auto 0; }
h1 { margin-top: 12px; font: 400 58px/1 Dela; letter-spacing: -0.03em; } p { margin-top: 12px; }
.star, .animal { position: absolute; } .eyes-open, .eyes-asleep { display: none; } .star svg, .animal svg { display: block; width: 100%; height: auto; overflow: visible; }
.star { left: 220px; top: 236px; width: 160px; transform: rotate(-6deg); }
.foot { position: absolute; left: 0; right: 0; bottom: 0; height: 112px; display: grid; grid-template-columns: repeat(3, 1fr); align-items: center; padding: 0 24px; background: #fff; }
.foot svg { display: block; width: 34px; height: 34px; margin: 0 auto 6px; fill: none; stroke: #00401e; stroke-width: 2.8; stroke-linecap: round; stroke-linejoin: round; } .foot b { font: 400 19px/1.15 Dela; letter-spacing: -0.02em; }
</style><img class="logo" src="${file("public/logo.svg")}"><h1>WELCOME TO<br>THE TEAM!</h1><p>${line}</p>
${[[36, 300, -8], [122, 326, 6], [408, 326, -6], [494, 300, 8]].map(([x, y, r], i) => `<div class="animal" style="left:${x}px;top:${y}px;width:70px;transform:rotate(${r}deg)">${animals[i % animals.length]}</div>`).join("")}
<div class="star">${star}</div>
<div class="foot">${jobs.map(([i, words]) => `<div>${icons[i]}<b>${words}</b></div>`).join("")}</div></html>`);
  const page = await browser.newPage({ viewport: { width: 600, height: 520 }, deviceScaleFactor: 2 });
  await page.goto(pathToFileURL(`${temp}/welcome.html`).href);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${root}public/email/welcome-${role}.jpg`, type: "jpeg", quality: 86 });
}
await browser.close();
