// Draws the star mouse pointer: `npm run cursors` makes the pictures in public/cursors, from the star in src/app/icon.svg.
// 32 px is the largest size browsers show everywhere on a page. The tip at the top left is the point that clicks (--star-cursor in globals.css).
import { mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const star = / d="([^"]+)"/.exec(readFileSync("src/app/icon.svg", "utf8"))[1];
const TURN = -48; // Turns one point of the star to the top left, like an arrow.
const faces = {
  star: ["#FFF200", '<path d="M68 99q10-15 20 0M112 99q10-15 20 0" fill="none" stroke="#231F20" stroke-width="9" stroke-linecap="round"/><path d="M88 112q12 18 24 0z" fill="#231F20"/>'],
  tap: ["#FF9ACB", '<circle cx="79" cy="97" r="10" fill="#231F20"/><circle cx="121" cy="97" r="10" fill="#231F20"/><path d="M86 112q14 22 28 0z" fill="#231F20"/>'],
};
mkdirSync("public/cursors", { recursive: true });
const browser = await chromium.launch();
for (const scale of [1, 2]) {
  const page = await browser.newPage({ viewport: { width: 32, height: 32 }, deviceScaleFactor: scale });
  for (const [name, [color, face]] of Object.entries(faces)) {
    await page.setContent(`<style>body{margin:0}svg{display:block}</style><svg width="32" height="32" viewBox="-12 -12 224 224"><g transform="rotate(${TURN} 100 100)" stroke-linejoin="round"><path d="${star}" fill="#fff" stroke="#fff" stroke-width="30"/><path d="${star}" fill="${color}" stroke="#00401E" stroke-width="16"/></g>${face}</svg>`);
    await page.screenshot({ path: `public/cursors/${name}${scale === 2 ? "@2x" : ""}.png`, omitBackground: true });
  }
}
await browser.close();
