// Makes a birthday greeting for one member, in bold color tiles like the New Year poster (owner's choice, 2026-12-27): `node ad/birthday-poster.mjs twice/sana`.
// Name, date, color and animal come from the live site. It uses no photos of members, only the site's own star and animals.
// With `--photo` at the end, the member's photo from the site is on it. Post those only if the photo may be used that way.
import { writeFile } from "node:fs/promises";
import { browser, file, groupLook, memberPhoto, open, root, STAR_24, temp } from "./poster-parts.mjs";

const who = process.argv[2] ?? "twice/sana", [slug] = who.split("/"), withPhoto = process.argv.includes("--photo");
const out = `birthday-${who.replace("/", "-")}${withPhoto ? "-photo" : ""}`;
const page = await open(`/groups/${who}`);
await page.waitForSelector(".member-tabs [aria-current] svg");
const { name, date, animal } = await page.evaluate(() => ({ name: document.querySelector("main h1").textContent.trim(), date: [...document.querySelectorAll("dt")].find((x) => x.textContent === "Birthday").nextElementSibling.textContent.trim().replace(/, \d{4}$/, ""), animal: document.querySelector(".member-tabs [aria-current] svg").outerHTML }));
const photo = withPhoto && (await memberPhoto(page, "1200"));
const { group, ring } = await groupLook(page, slug);
await page.goto(new URL("/birthdays", page.url()).href);
await page.waitForSelector(".birthday-stage svg.mascot");
const star = await page.evaluate(() => document.querySelector(".birthday-stage svg.mascot").outerHTML);
const cake = `<svg class="cake" viewBox="0 0 220 230"><g stroke="#fff" stroke-width="16" stroke-linejoin="round"><path d="M100 40h20v50h-20zM24 90h172v100H24zM10 190h200v22H10z"/></g>
<path d="M110 6c14 16 12 30 0 30s-14-14 0-30z" fill="#fff200" stroke="#fff" stroke-width="6" paint-order="stroke"/><rect x="101" y="40" width="18" height="52" rx="5" fill="#8cc8ff"/><path d="M101 58l18-10M101 78l18-10" stroke="#fff" stroke-width="5"/>
<path d="M24 108a18 18 0 0 1 18-18h136a18 18 0 0 1 18 18v82H24z" fill="#ffddea"/><path d="M24 108a18 18 0 0 1 18-18h136a18 18 0 0 1 18 18v14c0 22-29 22-29 0 0 26-29 26-29 0 0 20-28 20-28 0 0 26-29 26-29 0 0 20-28 20-28 0 0 22-29 22-29 0z" fill="#ff9acb"/>
<path d="M24 164h172" stroke="#d6246e" stroke-width="9" stroke-linecap="butt"/><rect x="8" y="188" width="204" height="24" rx="12" fill="#00a14b"/></svg>`;
const [month, day] = date.split(" ");
const html = `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: Dela; src: url("${file("node_modules/@fontsource/dela-gothic-one/files/dela-gothic-one-latin-400-normal.woff2")}"); }
@font-face { font-family: Fig; font-weight: 300 900; src: url("${file("node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2")}"); }
* { box-sizing: border-box; margin: 0; }
body { --mascot-edge: #00401e; --yellow: #fff200; --pink: #ff9acb; --green: #00a14b; --bunny: #ffddea; width: 1080px; height: 1350px; display: grid; grid-template: repeat(5, 270px) / repeat(4, 270px); overflow: hidden; color: #00401e; font: 600 26px/1.3 Fig; }
div { overflow: hidden; } .t { display: grid; place-items: center; align-content: center; text-align: center; }
.word { display: block; overflow: visible; } .word text { font-family: Dela; letter-spacing: -0.01em; }
.face, .face img { width: 100%; height: 100%; display: block; } .face img { object-fit: cover; object-position: 50% 0; }
.eyes-open, .eyes-asleep { display: none; } .art svg { display: block; overflow: visible; width: 100%; height: auto; }
</style>
<div class="t" style="grid-column:span 3;background:#00401e;color:#ff9acb;row-gap:22px"><svg class="word" data-w="700" data-h="88"><text>HAPPY</text></svg><svg class="word" data-w="700" data-h="88"><text>BIRTHDAY</text></svg></div>
<div class="t art" style="background:#ff8a4c"><span style="width:190px;margin-bottom:-4px">${cake}</span></div>
${photo ? `<div style="grid-area:2/1/4/3;background:#fff">${photo}</div>` : `<div class="t art" style="grid-area:2/1/4/3;background:#ff9acb"><span style="width:400px">${animal}</span></div>`}
<div class="t" style="grid-column:span 2;background:#8cc8ff;row-gap:16px"><svg class="word" data-w="440" data-h="50"><text>${month.toUpperCase()}</text></svg><svg class="word" data-w="440" data-h="128"><text>${day}</text></svg></div>
<div class="t art" style="background:#00a14b"><span style="width:200px;margin-top:34px">${star}</span></div>
<div class="t art" style="background:#b9a6ff"><span style="width:${photo ? 190 : 150}px">${photo ? animal : `<svg viewBox="0 0 24 24"><path d="${STAR_24}" fill="#fff7fb"/></svg>`}</span></div>
<div class="t name" style="position:relative;grid-column:span 4;background:#fff200;color:#d6246e"><svg class="word" data-w="960" data-h="176"><text>${name.toUpperCase()}</text></svg></div>
<div class="t" style="grid-column:span 2;background:${ring}"><svg class="word" data-w="420" data-h="84"><text>${group}</text></svg></div>
<div class="t" style="grid-column:span 2;background:#fff7fb"><img src="${file("public/logo.svg")}" width="300" style="display:block"><b style="margin-top:12px;font-size:29px;line-height:1.2">Send a cheer on<br>mychouchou.pages.dev</b><span style="font-size:18.500px;margin-top:8px">Fan-made. Not affiliated with any artist or agency.</span></div>`;
await writeFile(`${temp}/${out}.html`, html);
const p = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 2 });
await p.goto(`file://${temp}/${out}.html`);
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
    tile.insertAdjacentHTML("beforeend", `<svg viewBox="0 0 24 24" style="position:absolute;overflow:visible;width:${size}px;top:${135 - size / 2 + (i ? (side ? -38 : 38) : 0)}px;${side ? "right" : "left"}:${count - 1 ? room - x - size : x}px;transform:rotate(${side ? -8 : 10}deg)"><path d="${d}" fill="${(i + side) % 2 ? "#00a14b" : "#ff8a4c"}"/></svg>`);
  }
}, STAR_24);
await p.waitForTimeout(400);
await p.screenshot({ path: `${root}ad/${out}.png` });
await browser.close();
