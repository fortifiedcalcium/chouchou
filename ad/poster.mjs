// Makes the poster (ad/chouchou-poster.png) from the live site: real screens, the real logo, star and icons.
// Run `node ad/poster.mjs`. It needs Playwright with Chromium, like the ad. The picture is not saved in the project.
import { pathToFileURL } from "node:url";
import { file, open, save, temp } from "./poster-parts.mjs";

// A fan's own view, kept in this browser only. Votes and other people's numbers are never made up.
const mine = { follows: ["izna"], stickers: ["mai", "jeemin", "koko", "sarang", "jungeun", "saebi"].map((m) => `izna/${m}`), votes: {}, reminders: [], fromAccount: false };
async function screen(name, path) {
  const page = await open(path, mine);
  await page.waitForSelector(".photo-img");
  await page.waitForTimeout(3000);
  await page.screenshot({ path: `${temp}/${name}.png` });
  return page.evaluate(() => ({
    star: document.querySelector("svg.mascot").outerHTML,
    icons: Object.fromEntries([...document.querySelectorAll(".bottom-menu a")].map((a) => [a.getAttribute("href"), a.querySelector("svg").outerHTML])),
  }));
}
const [art] = await Promise.all([screen("stickers", "/stickers/izna"), screen("birthdays", "/birthdays")]);

const phone = (name) => `<div class="phone"><img src="${pathToFileURL(`${temp}/${name}.png`).href}"></div>`;
await save("chouchou-poster", `
body { background: #ff9acb; }
h1 { padding-top: 48px; font: 400 76px/1 Dela; letter-spacing: -0.03em; }
.logo { display: block; width: 640px; margin: 14px auto 0; }
.about { margin-top: 16px; font-size: 31px; font-weight: 600; } .means { font-size: 25px; }
.phones { position: absolute; top: 503px; left: 0; right: 0; display: flex; justify-content: center; gap: 52px; }
.phone { width: 404px; height: 860px; padding: 14px; border-radius: 62px; background: #fff; box-shadow: 0 14px 0 #c7608f; }
.phone img { display: block; width: 100%; border-radius: 48px; }
.hello { position: absolute; left: 442px; top: 750px; width: 196px; transform: rotate(-6deg); }
.hello svg { display: block; width: 100%; height: auto; }
.features svg { display: block; width: 46px; height: 46px; margin: 0 auto 8px; fill: none; stroke: #00401e; stroke-width: 2.8; stroke-linecap: round; stroke-linejoin: round; overflow: visible; } .features path { fill: none; stroke: #00401e; }`, `
<h1>MEET YOUR</h1><img class="logo" src="${file("public/logo.svg")}">
<p class="about">A fan-made home for girl groups and boy groups, from anywhere.</p>
<p class="means">Chouchou is French for “the favorite one”.</p>
<div class="phones">${phone("stickers")}${phone("birthdays")}</div>
<div class="hello">${art.star}</div>`, [
  [art.icons["/groups"], "Meet", "every member"], [art.icons["/stickers"], "Collect", "them as stickers"],
  [art.icons["/poll"], "Vote", "for your favorite"], [art.icons["/birthdays"], "Celebrate", "their birthdays"],
]);
