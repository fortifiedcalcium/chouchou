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
    localStorage.setItem("chouchou-notice", "version-1.1");
  }, saved && JSON.stringify(saved));
  const page = await context.newPage();
  await page.route(/cloudflareinsights/, (r) => r.abort());
  await setUp?.(page);
  await page.goto(SITE + path);
  return page;
}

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

/** `headline` and `about` are two lines each, `features` are [icon, word, rest of the line], `call` is an extra dark strip. Saves ad/<name>.png, 2160 by 2700. */
export async function save(name, { background, headline, about, style, picture, features, call, address = "mychouchou.pages.dev" }) {
  await writeFile(`${temp}/${name}.html`, `<!doctype html><html lang="en"><meta charset="utf-8"><style>${css}
body { background: ${background}; }${style}</style>
<img class="logo" src="${file("public/logo.svg")}">
<h1>${headline.join("<br>")}</h1><p class="about">${about[0]}</p><p class="more">${about[1]}</p>${picture}
${call ? `<p class="call"><b>${call[0]}</b>${call[1]}</p>` : ""}
<div class="foot"><div class="features">${features.map(([art, a, b]) => `<div>${art}<b>${a}</b><span>${b}</span></div>`).join("")}</div>
<div class="end"><p>Fan-made. Not affiliated <br>with any artist or agency.</p><div class="url">${address}</div><div class="anthracite"></div></div></div></html>`);
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 2 });
  await page.goto(pathToFileURL(`${temp}/${name}.html`).href);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${root}ad/${name}.png` });
  await browser.close();
}

const art = await readFile(`${root}src/components/art.tsx`, "utf8");
export const [SCALLOP_200, STAR_24] = ["SCALLOP_200", "STAR_24"].map((k) => new RegExp(`${k} =\\s*"([^"]+)"`).exec(art)[1]);

/** The group's name and color, as on the Groups page. */
export async function groupLook(page, slug) {
  await page.goto(new URL("/groups", page.url()).href);
  await page.waitForSelector(".frame");
  const look = await page.evaluate((slug) => {
    const card = [...document.querySelectorAll("main a")].find((a) => a.getAttribute("href") === `/groups/${slug}`).closest("div:has(.frame), li, article");
    const color = /var\((--(?:ring-[a-z]+|pink))\)/.exec(card.outerHTML)[1];
    return { group: card.querySelector("h2, h3, b, .group-name")?.textContent.trim() ?? slug, ring: getComputedStyle(document.documentElement).getPropertyValue(color) };
  }, slug);
  return { ...look, accent: /ff9acb/i.test(look.ring) ? "#ffddea" : "#ff9acb" }; // Pink stars would not show on pink.
}

/** Wide photos with the face at one side: how far across to look on a poster. Only until the owner places the photo with Adjust. */
const ASIDE = { "/groups/rescene/minami": "0%" };

/** The main photo of the open member page, placed as on the site, in the scalloped frame. */
export async function memberPhoto(page, size) {
  const shown = () => { const i = document.querySelector("main .frame img"); return i?.complete && i.naturalWidth > 0; };
  await page.waitForFunction(shown, null, { timeout: 15000 });
  const { src, fit } = await page.evaluate(() => { const i = document.querySelector("main .frame img"); return { src: i.currentSrc, fit: i.getAttribute("style") ?? "" }; });
  const aside = ASIDE[new URL(page.url()).pathname];
  const place = aside ? fit.replace(/object-position:\s*50% 0%?/, `object-position:${aside} 0`) : fit;
  const picture = await page.request.get(src.replace(/(480|1200)(?=\D*$)/, size));
  if (!picture.ok()) throw new Error(`The photo on ${page.url()} did not load.`);
  return `<div class="face"><img style="${place}" src="data:image/webp;base64,${(await picture.body()).toString("base64")}"></div>`;
}

/** Small stars around the picture: [x, y, size, turn, color] each. */
export const sparkles = (list) => list.map(([x, y, size, turn, color]) => `<svg class="bit" viewBox="0 0 24 24" style="left:${x}px;top:${y}px;width:${size}px;transform:rotate(${turn}deg)"><path d="${STAR_24}" fill="${color}"/></svg>`).join("");

/** No white strip: a big name, the address, and the fan-made line small on the color. */
export const plain = `.logo { width: 270px; margin-top: 44px; } h1 { margin-top: 0; line-height: 165px; } h1 small { display: inline-block; line-height: 1; margin-bottom: 6px; font-size: 76px; letter-spacing: -0.02em; }
.about { font-size: 38px; font-weight: 700; margin-top: 18px; } .more { position: absolute; left: 0; right: 0; bottom: 92px; font-size: 38px; font-weight: 700; }
.foot { height: auto; bottom: 44px; padding: 0; background: none; } .features, .url, .anthracite, .end br { display: none; } .end { display: block; margin: 0; color: inherit; font-size: 23px; text-align: center; }
.bit { position: absolute; overflow: visible; }
.face { position: absolute; overflow: hidden; mask: url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><path d="${SCALLOP_200}"/></svg>`)}') center / 100% 100%; } .face img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: 50% 0; }`;

// The birthday and new group posters are bold color tiles, like the New Year poster (owner's choice, 2026-12-27).
const tileCss = `
@font-face { font-family: Dela; src: url("${file("node_modules/@fontsource/dela-gothic-one/files/dela-gothic-one-latin-400-normal.woff2")}"); }
@font-face { font-family: Fig; font-weight: 300 900; src: url("${file("node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2")}"); }
* { box-sizing: border-box; margin: 0; }
body { --mascot-edge: #00401e; --yellow: #fff200; --pink: #ff9acb; --green: #00a14b; --bunny: #ffddea; width: 1080px; height: 1350px; display: grid; overflow: hidden; color: #00401e; font: 600 26px/1.3 Fig; }
div { overflow: hidden; } .t { display: grid; place-items: center; align-content: center; text-align: center; }
.word { display: block; overflow: visible; } .word text { font-family: Dela; letter-spacing: -0.01em; }
.face, .face img { width: 100%; height: 100%; display: block; } .face img { object-fit: cover; object-position: 50% 0; }
.eyes-open, .eyes-asleep { display: none; } .art svg { display: block; overflow: visible; width: 100%; height: auto; }`;
/** Words as big as fit in `width` by `height`. They take the color of the text around them. */
export const word = (text, width, height) => `<svg class="word" data-w="${width}" data-h="${height}"><text>${text}</text></svg>`;
/** The logo, the address and the fan-made line, two tiles wide. */
export const brand = (line, logo = 300) => `<div class="t" style="grid-column:span 2;background:#fff7fb"><img src="${file("public/logo.svg")}" width="${logo}" style="display:block"><b style="margin-top:12px;font-size:29px;line-height:1.2">${line}<br>mychouchou.pages.dev</b><span style="font-size:18.500px;margin-top:8px">Fan-made. Not affiliated with any artist or agency.</span></div>`;
/** `grid` is the rows and columns. Short words in the tile `.name` get stars beside them. Saves ad/<name>.png, 2160 by 2700. */
export async function saveTiles(name, grid, tiles, style = "") {
  await writeFile(`${temp}/${name}.html`, `<!doctype html><html lang="en"><meta charset="utf-8"><style>${tileCss} body { grid-template: ${grid}; }${style}</style>${tiles}</html>`);
  const p = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 2 });
  await p.goto(pathToFileURL(`${temp}/${name}.html`).href);
  await p.evaluate(async () => {
    await Promise.all([document.fonts.load("100px Dela"), document.fonts.load("600 20px Fig")]);
    const pen = document.createElement("canvas").getContext("2d"); pen.font = "200px Dela"; pen.letterSpacing = "-2px";
    for (const svg of document.querySelectorAll(".word")) {
      const m = pen.measureText(svg.textContent), l = -m.actualBoundingBoxLeft, w = m.actualBoundingBoxRight - l, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      const k = Math.min(svg.dataset.w / w, svg.dataset.h / h);
      svg.setAttribute("viewBox", `${l} ${-m.actualBoundingBoxAscent} ${w} ${h}`); svg.setAttribute("width", w * k); svg.setAttribute("height", h * k);
      svg.firstElementChild.setAttribute("font-size", 200); svg.firstElementChild.setAttribute("fill", "currentColor");
    }
  });
  await p.evaluate((d) => {
    // Short names get stars beside them.
    const tile = document.querySelector(".name"), room = (1080 - tile.querySelector(".word").getBoundingClientRect().width) / 2;
    const count = room > 330 ? 2 : room > 190 ? 1 : 0;
    for (const side of [0, 1]) for (let i = 0; i < count; i++) {
      const size = 104 - i * 34, x = room * (i + 1) / (count + 1) - size / 2 - (count - 1) * (i ? -12 : 12);
      tile.insertAdjacentHTML("beforeend", `<svg viewBox="0 0 24 24" style="position:absolute;overflow:visible;width:${size}px;top:${tile.offsetHeight / 2 - size / 2 + (i ? (side ? -38 : 38) : 0)}px;${side ? "right" : "left"}:${count - 1 ? room - x - size : x}px;transform:rotate(${side ? -8 : 10}deg)"><path d="${d}" fill="${(i + side) % 2 ? "#00a14b" : "#ff8a4c"}"/></svg>`);
    }
  }, STAR_24);
  await p.waitForTimeout(400);
  await p.screenshot({ path: `${root}ad/${name}.png` });
  await browser.close();
}
