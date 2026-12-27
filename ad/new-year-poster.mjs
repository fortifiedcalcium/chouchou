// Makes the New Year poster in a cut-paper style: sheets of colored paper stacked like a small stage, each with its own shadow.
// Run `node ad/new-year-poster.mjs` for ad/new-year-2027.png, for posts (4:5), and add `--story` for a tall one (9:16).
// It needs nothing from the live site and uses no photos of members. The logo is the real one, never redrawn.
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? "playwright");

const root = new URL("../", import.meta.url);
const story = process.argv.includes("--story");
const YEAR = "2027";
const W = 1080, H = story ? 1920 : 1350;
const [, STAR] = (await readFile(new URL("src/components/art.tsx", root), "utf8")).match(/STAR_200 =\s*"([^"]+)"/);
const data = async (path, type) => `data:${type};base64,${(await readFile(new URL(path, root))).toString("base64")}`;
const dela = await data("node_modules/@fontsource/dela-gothic-one/files/dela-gothic-one-latin-400-normal.woff2", "font/woff2");
const fig = await data("node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2", "font/woff2");
const logo = await data("public/logo.svg", "image/svg+xml");

// Always the same "random", so the poster comes out the same each time.
let seed = 27;
const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a); };
const n = (v) => Number(v.toFixed(1));

const cx = W / 2, top = story ? 250 : 0; // The stage moves down in a story, where apps cover the top.
const paper = (inside, deep = 1) => `<g class="p${deep}">${inside}</g>`;

/** A sheet with a cloud-shaped hole. `w` and `h` are half the hole's size. */
function sheet(color, w, h, bumps, turn) {
  const cy = H / 2;
  // Walk around a shape between an oval and a rectangle, and put a bump after every same length.
  const p = 0.62, ring = Array.from({ length: 721 }, (_, i) => { const a = (i / 720) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * Math.abs(c) ** p * w, Math.sign(s) * Math.abs(s) ** p * h]; });
  const far = [0];
  for (let i = 1; i < ring.length; i++) far.push(far[i - 1] + Math.hypot(ring[i][0] - ring[i - 1][0], ring[i][1] - ring[i - 1][1]));
  const points = Array.from({ length: bumps }, (_, i) => {
    const want = ((i + turn + rnd(-0.12, 0.12) + bumps) / bumps % 1) * far.at(-1), [x, y] = ring[far.findIndex((f) => f >= want)];
    return [cx + x, cy + y];
  });
  const hole = points.map(([x, y], i) => {
    const [x2, y2] = points[(i + 1) % bumps];
    const r = Math.hypot(x2 - x, y2 - y) * 0.56;
    return `${i ? "" : `M${n(x)} ${n(y)}`}A${n(r)} ${n(r)} 0 0 1 ${n(x2)} ${n(y2)}`;
  }).join("");
  return paper(`<path fill="${color}" fill-rule="evenodd" d="M-60-60H${W + 60}V${H + 60}H-60Z${hole}Z"/>`, 3);
}

/** Fireworks cut from paper: rounds of petals, the outer ones with a dot at the end. */
const bursts = []; // Their middles, so no confetti lies on them.
function firework(x, y, r, colors, petals = 12) {
  bursts.push([x, y]);
  const round = (len, from, wide, color, turn, dots) => Array.from({ length: petals }, (_, i) =>
    `<g transform="rotate(${n((i / petals) * 360 + turn)})"><path fill="${color}" d="M0 ${-from}C${wide} ${-(from + (len - from) * 0.55)} ${wide} ${-len} 0 ${-len}C${-wide} ${-len} ${-wide} ${-(from + (len - from) * 0.55)} 0 ${-from}Z"/>${dots ? `<circle cy="${-len - 16}" r="${n(r * 0.035 + 2)}" fill="${colors[2]}"/>` : ""}</g>`).join("");
  return `<g transform="translate(${x} ${y}) rotate(${n(rnd(0, 20))})">${paper(round(r, r * 0.42, r * 0.055, colors[0], 0, true))}${paper(round(r * 0.66, r * 0.2, r * 0.06, colors[1], 180 / petals, false))}${paper(`<circle r="${n(r * 0.1)}" fill="${colors[2]}"/>`)}</g>`;
}

const little = (x, y, size, color, turn = 0) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${turn}) scale(${n(size / 20) / 10}) translate(-100 -100)"><path d="${STAR}" fill="${color}"/></g>`;
const hanging = (x, y, size, color, turn) => `<path d="M${x}-20V${y}" stroke="#ffe9a8" stroke-width="2.500" opacity=".75"/>${paper(little(x, y, size, color, turn), 2)}`;

const hat = (x, y, turn, size, a, b) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})">${paper(`<path d="M-25 8L0-56L25 8Q0 20-25 8Z" fill="${a}"/><path d="M-17-13L13-23L17-12L-21-1ZM-9-34L6-41L9-33L-13-24Z" fill="${b}"/>`)}${paper(`<circle cy="-57" r="10" fill="${b}"/>`)}</g>`;
const ink = `fill="none" stroke="#2b1530" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"`;
const cheeks = (x, y, r = 8) => `<circle cx="${-x}" cy="${y}" r="${r}" fill="#ff8fbd"/><circle cx="${x}" cy="${y}" r="${r}" fill="#ff8fbd"/>`;
const happy = (x, y) => `<path d="M${-x - 8} ${y}q8-11 16 0M${x - 8} ${y}q8-11 16 0" ${ink}/>`;
const smile = (y) => `<path d="M-9 ${y}q9 15 18 0z" fill="#2b1530" stroke="#2b1530" stroke-width="4" stroke-linejoin="round"/>`;
/** The site's four animals, cut from paper: head, ears and body are separate pieces. */
const friends = {
  bunny: `${paper(`<ellipse cx="-24" cy="-88" rx="17" ry="46" transform="rotate(-9 -24 -88)" fill="#ffe3ee"/><ellipse cx="26" cy="-88" rx="17" ry="46" transform="rotate(11 26 -88)" fill="#ffe3ee"/>`)}<ellipse cx="-24" cy="-88" rx="8" ry="32" transform="rotate(-9 -24 -88)" fill="#ff9ec4"/><ellipse cx="26" cy="-88" rx="8" ry="32" transform="rotate(11 26 -88)" fill="#ff9ec4"/>${paper(`<ellipse cy="98" rx="56" ry="60" fill="#ffd3e4"/>`)}${paper(`<ellipse rx="66" ry="60" fill="#ffe3ee"/>`, 2)}${happy(26, -2)}${smile(14)}${cheeks(45, 16)}`,
  bear: `${paper(`<circle cx="-48" cy="-46" r="25" fill="#c98f5e"/><circle cx="48" cy="-46" r="25" fill="#c98f5e"/>`)}<circle cx="-48" cy="-46" r="12" fill="#f3d3b3"/><circle cx="48" cy="-46" r="12" fill="#f3d3b3"/>${paper(`<ellipse cy="100" rx="62" ry="62" fill="#b57c4d"/>`)}${paper(`<ellipse rx="72" ry="64" fill="#c98f5e"/>`, 2)}${paper(`<ellipse cy="20" rx="32" ry="24" fill="#f3d3b3"/>`)}<ellipse cy="9" rx="8" ry="6" fill="#2b1530"/><path d="M-9 21q9 11 18 0" ${ink}/>${happy(32, -8)}${cheeks(50, 16)}`,
  cat: `${paper(`<path d="M-62-14L-58-84L-10-52ZM62-14L58-84L10-52Z" fill="#d9d5ea" stroke="#d9d5ea" stroke-width="8" stroke-linejoin="round"/>`)}<path d="M-50-36L-48-64L-28-50ZM50-36L48-64L28-50Z" fill="#ff9ec4"/>${paper(`<ellipse cy="98" rx="56" ry="60" fill="#c4bfdc"/>`)}${paper(`<ellipse rx="69" ry="60" fill="#d9d5ea"/>`, 2)}${happy(28, -2)}${smile(14)}${cheeks(46, 16)}<path d="M-84 0l22 4M-84 22l22-5M84 0l-22 4M84 22l-22-5" ${ink} stroke-width="3.500"/>`,
  chick: `${paper(`<path d="M-6-56c-16-28 12-36 13-15 9-22 32-8 9 15z" fill="#ffc93c"/>`)}${paper(`<ellipse cy="98" rx="58" ry="60" fill="#ffd34f"/>`)}${paper(`<ellipse rx="69" ry="62" fill="#ffe66b"/>`, 2)}${happy(30, -6)}${paper(`<path d="M-15 5h30L0 25z" fill="#ff9838" stroke="#ff9838" stroke-width="4" stroke-linejoin="round"/>`)}${cheeks(48, 14)}`,
};
const friend = (kind, x, y, turn, size, wears) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})">${friends[kind]}${wears}</g>`;

/** A sparkler in someone's hand. */
const sparkler = (x, y, turn, r = 34) => `<g transform="translate(${x} ${y}) rotate(${turn})">${paper(`<path d="M0 0V-92" stroke="#f3d3b3" stroke-width="6" stroke-linecap="round"/>`)}<g transform="translate(0 -98)"><circle r="${r * 2.4}" fill="url(#glow)"/>${paper(Array.from({ length: 10 }, (_, i) => `<path transform="rotate(${i * 36})" d="M-3-10L0-${i % 2 ? r : r * 1.45}L3-10Z" fill="${i % 2 ? "#ffffff" : "#ffd84a"}"/>`).join(""))}<circle r="9" fill="#fffbe0"/></g></g>`;

/** Hills with a cloud edge. */
function hills(color, y, bump, shift, deep = 2) {
  let d = `M${-120 + shift} ${H + 80}V${y}`;
  for (let x = -120 + shift; x < W + 120; x += bump) d += `a${bump * 0.56} ${bump * 0.5} 0 0 1 ${bump} ${n(rnd(-9, 9))}`;
  return paper(`<path fill="${color}" d="${d}V${H + 80}Z"/>`, deep);
}

const CONFETTI = ["#ff9acb", "#fff200", "#7fe0c0", "#ffffff", "#8cc8ff", "#ffb48a"];
const confetti = (count, y1, y2) => Array.from({ length: count }, (_, i) => {
  let x, y;
  do { x = rnd(130, W - 130); y = rnd(y1, y2); } while (Math.abs(x - cx) < 420 && y > top + 70 && y < top + 760 || bursts.some(([a, b]) => Math.hypot(a - x, b - y) < 62));
  const c = CONFETTI[i % CONFETTI.length], a = n(rnd(0, 180));
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${a})">${i % 3 ? `<rect x="-9" y="-4" width="18" height="8" rx="2" fill="${c}"/>` : `<circle r="6" fill="${c}"/>`}</g>`;
}).join("");

const ground = story ? 1490 : 1082; // Where the front cloud starts.
const words = top + 330, year = top + 700;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
  <radialGradient id="night" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#3b2a86"/><stop offset=".6" stop-color="#221a5c"/><stop offset="1" stop-color="#150f3f"/></radialGradient>
  <radialGradient id="glow"><stop offset="0" stop-color="#ffe98a" stop-opacity=".75"/><stop offset="1" stop-color="#ffe98a" stop-opacity="0"/></radialGradient>
  <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".55 .6" numOctaves="4" seed="7" result="t"/><feDiffuseLighting in="t" lighting-color="#fff" surfaceScale=".9"><feDistantLight azimuth="235" elevation="31"/></feDiffuseLighting></filter>
</defs>
<rect width="${W}" height="${H}" fill="url(#night)"/>
<circle cx="${cx}" cy="${year - 90}" r="430" fill="url(#glow)" opacity=".34"/>
${Array.from({ length: 46 }, () => `<circle cx="${n(rnd(130, W - 130))}" cy="${n(rnd(110, ground - 150))}" r="${n(rnd(1.5, 3.6))}" fill="#fff" opacity="${n(rnd(0.4, 0.95))}"/>`).join("")}
${firework(cx, top + 176, 78, ["#ffd84a", "#fff6b8", "#ff9acb"], 14)}
${firework(232, top + 850, 142, ["#ff9acb", "#ffd3e6", "#fff200"])}
${firework(852, top + 842, 150, ["#7fe0c0", "#d5fbee", "#ffd84a"], 14)}
${firework(cx - 6, top + 880, 84, ["#8cc8ff", "#dff0ff", "#ffffff"], 10)}
${story ? firework(378, 1272, 84, ["#ffb48a", "#ffe0c9", "#fff200"], 12) + firework(716, 1276, 80, ["#b9a6ff", "#e7e0ff", "#ff9acb"], 12) : ""}
${hills("#4a2c86", ground - 118, 190, 40)}${hills("#6d3596", ground - 58, 150, 0)}
${sheet("#6a2a86", 424, story ? 846 : 560, 24, 0.55)}
${sheet("#a8368f", 450, story ? 872 : 586, 25, 0.6)}
${sheet("#e0559f", 476, story ? 898 : 612, 26, 0.3)}
${sheet("#ff9acb", 502, story ? 924 : 638, 27, 0.8)}
${hanging(190, top + 206, 66, "#ffe45c", -12)}${hanging(322, top + 132, 46, "#ffffff", 10)}${hanging(762, top + 138, 48, "#7fe0c0", -8)}${hanging(890, top + 212, 68, "#ffe45c", 14)}
<g class="p1">${confetti(story ? 40 : 30, top + 150, ground - 60)}</g>
<g id="words"></g><g id="year"></g>
<g id="hero"></g>
${friend("bear", 244, ground - 66, -7, 1.16, `${hat(-6, -56, -8, 1, "#7fe0c0", "#ffffff")}`)}
${friend("chick", 836, ground - 62, 8, 1.16, `${hat(4, -58, 8, 1, "#8cc8ff", "#fff200")}`)}
${friend("bunny", 446, ground - 50, -3, 1.12, `${hat(1, -56, 3, 0.82, "#fff200", "#ff6fae")}`)}
${friend("cat", 640, ground - 50, 4, 1.12, `${hat(0, -52, 2, 0.9, "#ff6fae", "#ffffff")}`)}
${sparkler(130, ground - 14, -14)}${paper(`<ellipse cx="134" cy="${ground - 8}" rx="25" ry="22" fill="#c98f5e"/>`)}
${sparkler(950, ground - 14, 14)}${paper(`<ellipse cx="946" cy="${ground - 8}" rx="25" ry="22" fill="#ffe66b"/>`)}
${hills("#ffc4dc", ground + 48, 170, -30, 3)}
${hills("#fff4f8", ground + 88, 210, 20, 3)}
<image class="logo" href="${logo}" x="${cx - 165}" y="${ground + 84}" width="330" height="104"/>
<text class="line" x="${cx}" y="${ground + 222}">${"mychouchou.pages.dev"}</text>
</svg>`;

const html = `<!doctype html><html lang="en"><meta charset="utf-8"><style>
@font-face { font-family: Dela; src: url("${dela}"); }
@font-face { font-family: Fig; font-weight: 300 900; src: url("${fig}"); }
* { margin: 0; } body { position: relative; width: ${W}px; height: ${H}px; overflow: hidden; } body > svg { display: block; }
.p1 { filter: drop-shadow(0 -1px 0 #ffffff66) drop-shadow(0 3px 2px #1a0b3a73) drop-shadow(0 7px 7px #1a0b3a4d); }
.p2 { filter: drop-shadow(0 -1.5px 0 #ffffff80) drop-shadow(0 4px 3px #1a0b3a80) drop-shadow(0 12px 12px #1a0b3a59); }
.p3 { filter: drop-shadow(0 -1.5px 0 #ffffff70) drop-shadow(0 5px 4px #1a0b3a73) drop-shadow(0 16px 20px #1a0b3a73); }
text { text-anchor: middle; } .word { font: 400 71px Dela; } .digit { font: 400 330px Dela; }
.line { font: 700 30px Fig; fill: #5a1e6b; }
.logo { filter: drop-shadow(0 3px 2px #1a0b3a40) drop-shadow(0 8px 8px #1a0b3a2e); }
.grain { position: absolute; inset: 0; mix-blend-mode: soft-light; opacity: .7; }
</style>${svg}<svg class="grain" width="${W}" height="${H}"><rect width="100%" height="100%" filter="url(#grain)"/></svg>
<script>
const NS = "http://www.w3.org/2000/svg", pen = document.createElement("canvas").getContext("2d");
const wide = (font, s) => { pen.font = font; return pen.measureText(s).width; };
const put = (into, cls, s, x, y, turn, fill, deep) => { const g = document.createElementNS(NS, "g"); g.setAttribute("transform", \`translate(\${x} \${y}) rotate(\${turn})\`); g.setAttribute("class", deep); const t = document.createElementNS(NS, "text"); t.setAttribute("class", cls); t.setAttribute("fill", fill); t.textContent = s; g.append(t); into.append(g); return g; };
document.fonts.load("71px Dela").then(() => document.fonts.load("700 30px Fig")).then(() => {
  // "Happy New Year" on a soft arch, each letter its own piece of paper.
  const text = "HAPPY NEW YEAR", font = "400 71px Dela", gap = 3, box = document.getElementById("words");
  const sizes = [...text].map((c) => (c === " " ? 26 : wide(font, c)) + gap), total = sizes.reduce((a, b) => a + b, 0), R = 2300;
  let at = -total / 2;
  [...text].forEach((c, i) => {
    const mid = at + sizes[i] / 2; at += sizes[i];
    if (c === " ") return;
    const a = mid / R, tip = [-3, 2, -2, 3, -2, 0, 3, -3, 2, 0, -2, 3, -3, 2][i];
    put(box, "word", c, ${cx} + Math.sin(a) * R, ${words} + (1 - Math.cos(a)) * R, a * 57.3 + tip, "#fff4f8", "p2");
  });
  // The year, two sheets deep. The zero is a ring the star looks out of.
  const year = document.getElementById("year"), colors = ["#ff9acb", "", "#7fe0c0", "#8cc8ff"], X = [${cx - 336}, 0, ${cx + 122}, ${cx + 328}], turn = [-5, 0, 3, 6], down = [8, 0, 0, 12];
  [...${JSON.stringify(YEAR)}].forEach((c, i) => {
    if (i === 1) return;
    const back = put(year, "digit", c, X[i], ${year} + down[i], turn[i], "#ffffff", "p3");
    back.firstChild.setAttribute("stroke", "#ffffff"); back.firstChild.setAttribute("stroke-width", "26"); back.firstChild.setAttribute("stroke-linejoin", "round");
    put(year, "digit", c, X[i], ${year} + down[i], turn[i], colors[i], "p1");
  });
  const x = ${cx - 106}, y = ${year - 118};
  document.getElementById("hero").innerHTML = \`<g transform="translate(\${x} \${y})"><g class="p3"><circle r="128" fill="none" stroke="#ffffff" stroke-width="62"/></g><g class="p1"><circle r="128" fill="none" stroke="#ffe45c" stroke-width="38"/></g>
    <g transform="rotate(-6) scale(1.42) translate(-100 -104)"><g class="p3"><path d="${STAR}" fill="#fff200" stroke="#ffffff" stroke-width="15" stroke-linejoin="round"/></g><g class="p1"><path d="${STAR}" fill="#fff200"/></g>
      <path d="M70 98q9-13 18 0M112 98q9-13 18 0" fill="none" stroke="#2b1530" stroke-width="6" stroke-linecap="round"/><path d="M90 109q10 16 20 0z" fill="#2b1530" stroke="#2b1530" stroke-width="5" stroke-linejoin="round"/><circle cx="63" cy="110" r="8" fill="#ff9ec4"/><circle cx="137" cy="110" r="8" fill="#ff9ec4"/>
      ${hat(128, 12, 17, 0.95, "#ff6fae", "#ffffff").replaceAll("`", "")}</g></g>\`;
  document.body.dataset.done = "yes";
});
</script></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
await page.setContent(html);
await page.waitForSelector("[data-done]", { state: "attached" });
const out = new URL(`new-year-${YEAR}${story ? "-story" : ""}.png`, import.meta.url).pathname;
await page.screenshot({ path: out });
await browser.close();
console.log(out);
