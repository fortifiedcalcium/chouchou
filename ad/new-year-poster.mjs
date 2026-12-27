// Makes the New Year poster from bold tiles: words, numbers, the star and the animals, each on its own color (the owner's choice out of six styles, 2026-12-27).
// Run `node ad/new-year-poster.mjs` for ad/new-year-2027.png, for posts (4:5), and add `--story` for a tall one (9:16).
// It needs nothing from the live site and uses no photos of members. The logo is the real one, never redrawn.
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright");

const root = new URL("../", import.meta.url);
const story = process.argv.includes("--story");
const [, STAR] = (await readFile(new URL("src/components/art.tsx", root), "utf8")).match(/STAR_200 =\s*"([^"]+)"/);
const data = async (path, type) => `data:${type};base64,${(await readFile(new URL(path, root))).toString("base64")}`;
const dela = await data("node_modules/@fontsource/dela-gothic-one/files/dela-gothic-one-latin-400-normal.woff2", "font/woff2");
const fig = await data("node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2", "font/woff2");
const logo = await data("public/logo.svg", "image/svg+xml");

const PINK = "#ff9acb", YELLOW = "#fff200", GREEN = "#00a14b", DARK = "#00401e", BLUE = "#8cc8ff", ORANGE = "#ff8a4c", WHITE = "#fff7fb", VIOLET = "#b9a6ff", HOT = "#f0407f", INK = "#231f20";
const W = 1080, H = story ? 1920 : 1350, ROWS = story ? 7 : 5, Q = 270;

/** One tile, `wide` spaces across. Everything in it is drawn on 270 by 270 for each space. */
const tile = (column, row, wide, color, inside) => `<svg x="${column * Q}" y="${row * H / ROWS}" width="${wide * Q}" height="${H / ROWS + 0.5}" viewBox="0 0 ${wide * Q} ${Q}" preserveAspectRatio="xMidYMid slice"><rect x="-9" y="-9" width="${wide * Q + 18}" height="${Q + 18}" fill="${color}"/>${inside}</svg>`;
/** Words are moved to the exact middle of their tile once the font is there. */
const word = (text, wide, color, size) => `<text class="word" data-x="${wide * Q / 2}" font-size="${size}" fill="${color}">${text}</text>`;
const at = (x, y, size, turn, inside) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})">${inside}</g>`;
const star = (x, y, size, color, turn = 0) => at(x, y, size, turn, `<path transform="translate(-100 -100)" d="${STAR}" fill="${color}"/>`);

const line = `fill="none" stroke="${INK}" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"`;
const eyes = (x, y) => `<path d="M${-x - 8} ${y}q8-11 16 0M${x - 8} ${y}q8-11 16 0" ${line}/>`;
const smile = `<path d="M-9 13q9 15 18 0z" fill="${INK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
const cheeks = (x, y) => `<circle cx="${-x}" cy="${y}" r="8.500" fill="#ff8fbd"/><circle cx="${x}" cy="${y}" r="8.500" fill="#ff8fbd"/>`;
const body = (color) => `<ellipse cy="98" rx="58" ry="60" fill="${color}"/>`;
// The site's four animals.
const friends = {
  bunny: `<g fill="#ffe3ee"><ellipse cx="-24" cy="-88" rx="17" ry="46" transform="rotate(-9 -24 -88)"/><ellipse cx="26" cy="-88" rx="17" ry="46" transform="rotate(11 26 -88)"/></g><g fill="#ff9ec4"><ellipse cx="-24" cy="-88" rx="8" ry="32" transform="rotate(-9 -24 -88)"/><ellipse cx="26" cy="-88" rx="8" ry="32" transform="rotate(11 26 -88)"/></g>${body("#ffd3e4")}<ellipse rx="66" ry="60" fill="#ffe3ee"/>${eyes(26, -2)}${smile}${cheeks(45, 16)}`,
  bear: `<g fill="#c98f5e"><circle cx="-48" cy="-46" r="25"/><circle cx="48" cy="-46" r="25"/></g><g fill="#f3d3b3"><circle cx="-48" cy="-46" r="12"/><circle cx="48" cy="-46" r="12"/></g>${body("#b57c4d")}<ellipse rx="72" ry="64" fill="#c98f5e"/><ellipse cy="20" rx="32" ry="24" fill="#f3d3b3"/><ellipse cy="9" rx="8" ry="6" fill="${INK}"/><path d="M-9 21q9 11 18 0" ${line}/>${eyes(32, -8)}${cheeks(50, 16)}`,
  cat: `<path d="M-62-14L-58-84L-10-52ZM62-14L58-84L10-52Z" fill="#d9d5ea"/><path d="M-50-38L-48-64L-30-51ZM50-38L48-64L30-51Z" fill="#ff9ec4"/>${body("#c4bfdc")}<ellipse rx="69" ry="60" fill="#d9d5ea"/>${eyes(28, -2)}${smile}${cheeks(46, 16)}<path d="M-82 0l20 4M-82 22l20-5M82 0l-20 4M82 22l-20-5" ${line}/>`,
  chick: `<path d="M-6-56c-16-28 12-36 13-15 9-22 32-8 9 15z" fill="#ffc93c"/>${body("#ffd34f")}<ellipse rx="69" ry="62" fill="#ffe66b"/>${eyes(30, -6)}<path d="M-15 5h30L0 25z" fill="#ff9838" stroke="#ff9838" stroke-width="4" stroke-linejoin="round"/>${cheeks(48, 14)}`,
};
const face = `<path d="M70 98q9-13 18 0M112 98q9-13 18 0" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M90 109q10 16 20 0z" fill="${INK}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><circle cx="63" cy="110" r="8" fill="#ff9ec4"/><circle cx="137" cy="110" r="8" fill="#ff9ec4"/>`;
const mascot = at(135, 137, 1.16, -6, `<g transform="translate(-100 -104)"><path d="${STAR}" fill="${YELLOW}"/>${face}</g>`);
const round = (n, inside) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${i * 360 / n} 135 135)">${inside}</g>`).join("");
const flower = (petals, middle) => `${round(8, `<ellipse cx="135" cy="70" rx="24" ry="58" fill="${petals}"/>`)}<circle cx="135" cy="135" r="30" fill="${middle}"/>`;
const firework = (a, b, middle) => `${round(12, `<path d="M135 92C143 62 143 34 135 26C127 34 127 62 135 92Z" fill="${a}"/>`)}<g transform="rotate(15 135 135)">${round(12, `<circle cx="135" cy="64" r="7" fill="${b}"/>`)}</g><circle cx="135" cy="135" r="19" fill="${middle}"/>`;
const rainbow = (colors, x, y) => colors.map((c, i) => `<circle cx="${x}" cy="${y}" r="${270 - i * 54}" fill="${c}"/>`).join("");
const heart = (color) => `<path fill="${color}" d="M135 226C82 184 42 150 42 106A47 47 0 0 1 135 84A47 47 0 0 1 228 106C228 150 188 184 135 226Z"/>`;
const checks = (color) => Array.from({ length: 9 }, (_, i) => (i % 2 ? "" : `<rect x="${(i % 3) * 90}" y="${Math.floor(i / 3) * 90}" width="90.500" height="90.500" fill="${color}"/>`)).join("");

const top = story ? 1 : 0;
const tiles = [
  tile(0, top, 3, DARK, word("HAPPY", 3, PINK, 168)), tile(3, top, 1, PINK, rainbow([HOT, ORANGE, YELLOW, WHITE], 0, 270)),
  tile(0, top + 1, 1, YELLOW, word("2", 1, HOT, 280)), tile(1, top + 1, 1, GREEN, mascot), tile(2, top + 1, 1, BLUE, word("2", 1, DARK, 280)), tile(3, top + 1, 1, HOT, word("7", 1, YELLOW, 280)),
  tile(0, top + 2, 1, BLUE, at(135, 172, 1.42, 0, friends.bear)), tile(1, top + 2, 2, WHITE, word("NEW", 2, HOT, 176)), tile(3, top + 2, 1, VIOLET, at(135, 172, 1.42, 0, friends.chick)),
  tile(0, top + 3, 1, ORANGE, flower(WHITE, YELLOW)), tile(1, top + 3, 3, YELLOW, word("YEAR", 3, GREEN, 208)),
  tile(0, top + 4, 1, GREEN, at(135, 204, 1.36, 0, friends.bunny)),
  tile(1, top + 4, 2, WHITE, `<image href="${logo}" x="70" y="50" width="400" height="126"/><text x="270" y="224" text-anchor="middle" font-family="Fig" font-weight="700" font-size="31" fill="${DARK}">mychouchou.pages.dev</text>`),
  tile(3, top + 4, 1, PINK, at(135, 176, 1.4, 0, friends.cat)),
  // Apps cover the top and the bottom of a story, so only shapes go there.
  ...(story ? [
    tile(0, 0, 1, HOT, firework(YELLOW, WHITE, PINK)), tile(1, 0, 1, YELLOW, rainbow([GREEN, WHITE, PINK, HOT], 270, 270)), tile(2, 0, 1, VIOLET, star(135, 135, 1.1, WHITE, 8)), tile(3, 0, 1, BLUE, firework(WHITE, YELLOW, HOT)),
    tile(0, 6, 1, YELLOW, heart(HOT)), tile(1, 6, 1, BLUE, firework(WHITE, HOT, YELLOW)), tile(2, 6, 1, ORANGE, checks(YELLOW)), tile(3, 6, 1, DARK, star(135, 135, 1.1, PINK, -8)),
  ] : []),
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
await page.setContent(`<!doctype html><html lang="en"><meta charset="utf-8"><style>
@font-face { font-family: Dela; src: url("${dela}"); }
@font-face { font-family: Fig; font-weight: 300 900; src: url("${fig}"); }
* { margin: 0; } svg { display: block; } .word { font-family: Dela; letter-spacing: -5px; }
</style><svg width="${W}" height="${H}">${tiles.join("")}</svg></html>`);
await page.evaluate(async () => {
  await Promise.all([document.fonts.load("100px Dela"), document.fonts.load("700 30px Fig")]);
  // The letters themselves in the middle, not the room the font keeps around them.
  const pen = document.createElement("canvas").getContext("2d");
  for (const text of document.querySelectorAll(".word")) {
    pen.font = `${text.getAttribute("font-size")}px Dela`;
    pen.letterSpacing = "-5px";
    const m = pen.measureText(text.textContent);
    text.setAttribute("x", text.dataset.x - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2);
    text.setAttribute("y", 135 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  }
});
const out = fileURLToPath(new URL(`new-year-2027${story ? "-story" : ""}.png`, import.meta.url));
await page.screenshot({ path: out });
await browser.close();
console.log(out);
