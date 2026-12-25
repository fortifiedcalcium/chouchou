// What the posters share, so they always look like one set: the logo, the headline, the two lines under it, the star, the icons and the strip at the bottom.
// A poster chooses only its background, its words and the picture in the middle.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright");
export const root = fileURLToPath(new URL("..", import.meta.url));
export const SITE = process.env.SITE ?? "https://mychouchou.pages.dev";
export const temp = `${root}.next/poster`;
await mkdir(temp, { recursive: true });
export const browser = await chromium.launch();
export const file = (path) => pathToFileURL(`${root}${path}`).href;
/** A phone with a picture saved in `temp`. */
export const phone = (name) => `<div class="phone"><img src="${pathToFileURL(`${temp}/${name}.png`).href}"></div>`;

/** A page of the site as a visitor sees it, with the notices already closed. Making a poster is not a visit. */
export async function open(path, saved, setUp) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, reducedMotion: "reduce", colorScheme: "light" });
  await context.addInitScript((choices) => {
    if (choices) localStorage.setItem("chouchou", choices);
    localStorage.setItem("chouchou-notice", "apply-2026-12,version-1.1");
  }, saved && JSON.stringify(saved));
  const page = await context.newPage();
  await page.route(/cloudflareinsights/, (r) => r.abort());
  await setUp?.(page);
  await page.goto(SITE + path);
  return page;
}

// The line about contributors is true while APPLICATIONS_OPEN in src/lib/apply-rules.ts is. Take it out when that closes.
const css = `
@font-face { font-family: Dela; src: url("${file("node_modules/@fontsource/dela-gothic-one/files/dela-gothic-one-latin-400-normal.woff2")}"); }
@font-face { font-family: Fig; font-weight: 300 900; src: url("${file("node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2")}"); }
* { box-sizing: border-box; margin: 0; }
body { --mascot-edge: #00401e; --yellow: #fff200; --pink: #ff9acb; --green: #00a14b; --bunny: #ffddea; width: 1080px; height: 1350px; position: relative; overflow: hidden; color: #00401e; font: 500 30px/1.35 Fig; text-align: center; }
body { display: flow-root; }
.logo { display: block; width: 236px; margin: 36px auto 0; }
h1 { margin-top: 14px; font: 400 92px/1 Dela; letter-spacing: -0.03em; }
.about { margin-top: 14px; font-size: 31px; font-weight: 600; } .more { font-size: 25px; }
.hello { position: absolute; } .hello svg { display: block; width: 100%; height: auto; }
.phones { position: absolute; top: 441px; left: 0; right: 0; display: flex; justify-content: center; gap: 52px; }
.phone { width: 404px; height: 860px; padding: 14px; border-radius: 62px; background: #fff; }
.phone img { display: block; width: 100%; border-radius: 48px; }
.call { position: absolute; left: 0; right: 0; bottom: 286px; height: 60px; background: #00401e; color: #fff; font-size: 25px; line-height: 60px; } .call b { margin-right: 14px; color: #fff200; font: 400 25px/1 Dela; letter-spacing: -0.02em; }
.foot { position: absolute; left: 0; right: 0; bottom: 0; height: 286px; padding: 34px 60px 0; background: #fff; }
.features { display: grid; grid-template-columns: repeat(4, 1fr); }
.features svg { display: block; width: 46px; height: 46px; margin: 0 auto 8px; fill: none; stroke: #00401e; stroke-width: 2.8; stroke-linecap: round; stroke-linejoin: round; overflow: visible; } .features path { fill: none; stroke: #00401e; }
.features b { display: block; font: 400 27px/1.15 Dela; letter-spacing: -0.02em; } .features span { font-size: 23px; }
.end { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; margin-top: 24px; font-size: 19px; color: #46604f; text-align: left; line-height: 1.3; }
.url { padding: 11px 26px 13px; border-radius: 40px; background: #ff9acb; border-bottom: 5px solid #c7608f; color: #00401e; font-size: 27px; font-weight: 700; }
.anthracite { justify-self: end; width: 150px; aspect-ratio: 920 / 118; background: #00a14b; mask: url("data:image/svg+xml;base64,${(await readFile(`${root}public/anthracite.svg`)).toString("base64")}") center / contain no-repeat; }`;

/** `headline` and `about` are two lines each, `features` are [icon, word, rest of the line]. Saves ad/<name>.png, 2160 by 2700. */
export async function save(name, { background, headline, about, style, picture, features, call = ["Contributors wanted!", "Apply at mychouchou.pages.dev/apply (18 or older)"], address = "mychouchou.pages.dev" }) {
  await writeFile(`${temp}/${name}.html`, `<!doctype html><html lang="en"><meta charset="utf-8"><style>${css}
body { background: ${background}; }${style}</style>
<img class="logo" src="${file("public/logo.svg")}">
<h1>${headline.join("<br>")}</h1><p class="about">${about[0]}</p><p class="more">${about[1]}</p>${picture}
<p class="call"><b>${call[0]}</b>${call[1]}</p>
<div class="foot"><div class="features">${features.map(([art, a, b]) => `<div>${art}<b>${a}</b><span>${b}</span></div>`).join("")}</div>
<div class="end"><p>Fan-made. Not affiliated<br>with any artist or agency.</p><div class="url">${address}</div><div class="anthracite"></div></div></div></html>`);
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 2 });
  await page.goto(pathToFileURL(`${temp}/${name}.html`).href);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${root}ad/${name}.png` });
  await browser.close();
}
