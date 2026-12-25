// Makes the poster (ad/chouchou-poster.png) from the live site: real screens, the real logo, star and icons.
// Run `node ad/poster.mjs`. It needs Playwright with Chromium, like the ad. The picture is not saved in the project.
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright");
const root = fileURLToPath(new URL("..", import.meta.url));
const SITE = process.env.SITE ?? "https://mychouchou.pages.dev";
const temp = `${root}.next/poster`;
await mkdir(temp, { recursive: true });
const browser = await chromium.launch();

// A fan's own view, kept in this browser only. Votes and other people's numbers are never made up.
const mine = { follows: ["izna"], stickers: ["mai", "jeemin", "koko", "sarang", "jungeun", "saebi"].map((m) => `izna/${m}`), votes: {}, reminders: [], fromAccount: false };
async function screen(name, path) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, reducedMotion: "reduce", colorScheme: "light" });
  await context.addInitScript((saved) => {
    localStorage.setItem("chouchou", saved);
    localStorage.setItem("chouchou-notice", "apply-2026-12,version-1.1");
  }, JSON.stringify(mine));
  const page = await context.newPage();
  await page.route(/cloudflareinsights/, (r) => r.abort()); // Making the poster is not a visit.
  await page.goto(SITE + path);
  await page.waitForSelector(".photo-img");
  await page.waitForTimeout(3000);
  await page.screenshot({ path: `${temp}/${name}.png` });
  const art = await page.evaluate(() => ({
    star: document.querySelector("svg.mascot").outerHTML,
    icons: Object.fromEntries([...document.querySelectorAll(".bottom-menu a")].map((a) => [a.getAttribute("href"), a.querySelector("svg").outerHTML])),
  }));
  await context.close();
  return art;
}
const [art] = await Promise.all([screen("stickers", "/stickers/izna"), screen("birthdays", "/birthdays")]);

const file = (path) => pathToFileURL(`${root}${path}`).href;
const features = [["/groups", "Meet", "every member"], ["/stickers", "Collect", "them as stickers"], ["/poll", "Vote", "for your favorite"], ["/birthdays", "Celebrate", "their birthdays"]];
const phone = (name) => `<div class="phone"><img src="${pathToFileURL(`${temp}/${name}.png`).href}"></div>`;
await writeFile(`${temp}/poster.html`, `<!doctype html><html lang="en" data-theme="light"><meta charset="utf-8">
<style>
@font-face { font-family: Dela; src: url("${file("node_modules/@fontsource/dela-gothic-one/files/dela-gothic-one-latin-400-normal.woff2")}"); }
@font-face { font-family: Fig; font-weight: 300 900; src: url("${file("node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2")}"); }
* { box-sizing: border-box; margin: 0; }
body { --mascot-edge: #00401e; --yellow: #fff200; --pink: #ff9acb; --green: #00a14b; width: 1080px; height: 1350px; position: relative; overflow: hidden; background: #ff9acb; color: #00401e; font: 500 30px/1.35 Fig; text-align: center; }
h1 { padding-top: 48px; font: 400 76px/1 Dela; letter-spacing: -0.03em; }
.logo { display: block; width: 640px; margin: 14px auto 0; }
.about { margin-top: 16px; font-size: 31px; font-weight: 600; } .means { font-size: 25px; }
.phones { position: absolute; top: 503px; left: 0; right: 0; display: flex; justify-content: center; gap: 52px; }
.phone { width: 404px; height: 860px; padding: 14px; border-radius: 62px; background: #fff; box-shadow: 0 14px 0 #c7608f; }
.phone img { display: block; width: 100%; border-radius: 48px; }
.hello { position: absolute; left: 442px; top: 750px; width: 196px; transform: rotate(-6deg); }
.hello svg { display: block; width: 100%; height: auto; }
.foot { position: absolute; left: 0; right: 0; bottom: 0; height: 286px; padding: 34px 60px 0; background: #fff; }
.features { display: grid; grid-template-columns: repeat(4, 1fr); }
.features svg { display: block; width: 46px; height: 46px; margin: 0 auto 8px; fill: none; stroke: #00401e; stroke-width: 2.8; stroke-linecap: round; stroke-linejoin: round; overflow: visible; } .features path { fill: none; stroke: #00401e; }
.features b { display: block; font: 400 27px/1.15 Dela; letter-spacing: -0.02em; } .features span { font-size: 23px; }
.end { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; margin-top: 24px; font-size: 19px; color: #46604f; text-align: left; line-height: 1.3; }
.url { padding: 11px 26px 13px; border-radius: 40px; background: #ff9acb; border-bottom: 5px solid #c7608f; color: #00401e; font-size: 27px; font-weight: 700; }
.anthracite { justify-self: end; width: 150px; aspect-ratio: 920 / 118; background: #00a14b; mask: url("data:image/svg+xml;base64,${(await import("node:fs")).readFileSync(`${root}public/anthracite.svg`).toString("base64")}") center / contain no-repeat; }
</style>
<h1>MEET YOUR</h1><img class="logo" src="${file("public/logo.svg")}">
<p class="about">A fan-made home for girl groups and boy groups, from anywhere.</p>
<p class="means">Chouchou is French for “the favorite one”.</p>
<div class="phones">${phone("stickers")}${phone("birthdays")}</div>
<div class="hello">${art.star}</div>
<div class="foot"><div class="features">${features.map(([href, a, b]) => `<div>${art.icons[href]}<b>${a}</b><span>${b}</span></div>`).join("")}</div>
<div class="end"><p>Fan-made. Not affiliated<br>with any artist or agency.</p><div class="url">mychouchou.pages.dev</div><div class="anthracite"></div></div></div></html>`);
const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 2 });
await page.goto(pathToFileURL(`${temp}/poster.html`).href);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(500);
await page.screenshot({ path: `${root}ad/chouchou-poster.png` });
await browser.close();
