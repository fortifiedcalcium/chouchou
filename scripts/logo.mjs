// Makes the moving logos from the still ones. It only splits the artwork into letters and adds motion:
// no shape is redrawn, and at rest it is the original logo. Run `npm run logo` if a logo file ever changes.
import { readFile, writeFile } from "node:fs/promises";

const PINK = "#FF9ACB";
const YELLOW = "#FFF200";
// The holes in the two Os come after the eight letters in the file.
const HOLES = { 8: 2, 9: 6 };
// Small glints on the letters: x, y, size, delay in seconds. Invisible except for a moment now and then.
const glints = [[121, 112, 0.42, 3.4], [395, 96, 0.5, 5.2], [540, 92, 0.42, 7.1]];

// The sparkles play twice and then rest. A loop makes the browser draw the whole logo again on every frame, for ever.
const css = `
.base{transform-origin:330px 120px;animation:base .5s cubic-bezier(.3,1.1,.5,1) both}
.letter{transform-box:fill-box;transform-origin:50% 100%;animation:drop .68s both;animation-delay:calc(.28s + var(--i)*.075s)}
.pop,.twinkle,.glint{transform-box:fill-box;transform-origin:50% 50%}
.pop{animation:pop .6s cubic-bezier(.3,1.5,.5,1) both;animation-delay:calc(1.2s + var(--i)*.16s)}
.twinkle{animation:twinkle 8s ease-in-out 2;animation-delay:calc(2.4s + var(--i)*3.1s)}
.glint{opacity:0;animation:glint 9s ease-in-out 2;animation-delay:var(--d)}
@keyframes base{from{transform:scale(.55) rotate(-5deg);opacity:0}}
@keyframes drop{0%{transform:translateY(-46px) scale(.8,1.15);opacity:0;animation-timing-function:ease-in}25%{opacity:1}48%{transform:scale(1.14,.8);animation-timing-function:ease-out}70%{transform:translateY(-8px) scale(.96,1.06);animation-timing-function:ease-in}86%{transform:scale(1.04,.95)}100%{transform:none}}
@keyframes pop{from{transform:scale(0) rotate(-170deg)}}
@keyframes twinkle{0%,12%,100%{transform:none}4%{transform:scale(.66) rotate(24deg)}8%{transform:scale(1.14) rotate(-6deg)}}
@keyframes glint{0%,9%,100%{opacity:0;transform:scale(0) rotate(-40deg)}4.5%{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
`.trim().replace(/\n/g, "");

/** The same points, written shorter: each one counted from the point before it, to a tenth of a unit (the logo is 607 units wide). */
function shorter(d) {
  const write = (numbers) => numbers.map((n, i) => { const t = String(n / 10).replace(/^(-?)0\./, "$1."); return i && !t.startsWith("-") ? ` ${t}` : t; }).join("");
  let x = 0, y = 0, out = "", last = "";
  for (const [, letter, rest] of d.matchAll(/([MCLZ])([^MCLZ]*)/g)) {
    const n = (rest.match(/-?\d*\.?\d+/g) ?? []).map((v) => Math.round(v * 10));
    if (letter === "Z") { out += "Z"; last = "Z"; continue; }
    if (letter === "M") { [x, y] = n; out += `M${write(n)}`; last = "M"; continue; }
    const step = letter === "C" ? 6 : 2;
    for (let i = 0; i < n.length; i += step) {
      const part = write(n.slice(i, i + step).map((v, k) => v - (k % 2 ? y : x)));
      const same = last === letter;
      out += (same ? (part.startsWith("-") ? "" : " ") : letter.toLowerCase()) + part;
      last = letter;
      [x, y] = n.slice(i + step - 2, i + step);
    }
  }
  return out;
}

/** The middle, the top and the bottom of a shape written the short way. */
function box(d) {
  let x = 0, y = 0;
  const xs = [], ys = [];
  for (const [, letter, rest] of d.matchAll(/([McCLlZ])([^McCLlZ]*)/g)) {
    const n = (rest.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number);
    const step = letter === "c" ? 6 : 2;
    for (let i = 0; i < n.length; i += step) {
      const [dx, dy] = n.slice(i + step - 2, i + step);
      [x, y] = letter === "M" ? [dx, dy] : [x + dx, y + dy];
      xs.push(x); ys.push(y);
    }
  }
  return { x: (Math.min(...xs) + Math.max(...xs)) / 2, top: Math.min(...ys), bottom: Math.max(...ys) };
}

const HOP = 0.36; // Seconds from one letter to the next.
const HIGH = 40; // How far above the letters the star jumps.
const STAR = 0.46; // The size of the star beside the logo.

/** The loading screen's logo: the star hops over the letters and back, and each letter gives way under it. */
async function loading(open, base, letters, stars, letterLook, starLook) {
  const [, star] = (await readFile(new URL("../src/components/art.tsx", import.meta.url), "utf8")).match(/STAR_200 =\s*"([^"]+)"/);
  const at = letters.map(box);
  const route = [0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2, 1, 0]; // There and back, so it never jumps to the start.
  const hops = route.length - 1;
  const pc = (n) => `${Math.round(n * 10000 / hops) / 100}%`;
  const across = route.map((l, i) => `${pc(i)}{transform:translateX(${at[l].x.toFixed(1)}px)}`).join("");
  const up = route.map((l, i) => {
    const here = at[l].top + 5;
    const land = `${pc(i)}{transform:translateY(${here.toFixed(1)}px);animation-timing-function:cubic-bezier(.2,.6,.5,1)}`;
    return i === hops ? land : `${land}${pc(i + 0.5)}{transform:translateY(${(Math.min(here, at[route[i + 1]].top + 5) - HIGH).toFixed(1)}px);animation-timing-function:cubic-bezier(.5,0,.8,.4)}`;
  }).join("");
  const give = letters.map((_, l) => {
    const steps = new Map([[0, "none"], [hops, "none"]]);
    route.forEach((r, i) => {
      if (r !== l) return;
      const from = i % hops;
      if (from) steps.set(from - 0.12, "none");
      for (const [after, look] of [[0, "scale(1.04,.94)"], [0.14, "scale(1.13,.78)"], [0.42, "scale(.95,1.09)"], [0.68, "scale(1.03,.97)"], [0.9, "none"]]) steps.set(from + after, look);
      if (!from) steps.set(hops, "scale(1.04,.94)").set(hops - 0.12, "none");
    });
    return `@keyframes g${l}{${[...steps].sort((a, b) => a[0] - b[0]).map(([n, look]) => `${pc(n)}{transform:${look}}`).join("")}}`;
  }).join("");
  const all = `${(hops * HOP).toFixed(2)}s`;
  const style = `
.rock{transform-origin:330px 200px;animation:rock ${HOP * 4}s ease-in-out infinite alternate}
.letter{transform-box:fill-box;transform-origin:50% 100%;animation:${all} linear infinite}
.across{animation:across ${all} linear infinite}
.up{animation:up ${all} infinite}
.squash{animation:squash ${HOP}s ease-in-out infinite}
.lean{transform-origin:0 -40px;animation:lean ${all} ease-in-out infinite}
.twinkle{transform-box:fill-box;transform-origin:50% 50%;animation:twinkle ${HOP * 4}s ease-in-out infinite;animation-delay:calc(var(--i)*${HOP * -2}s)}
@keyframes rock{from{transform:rotate(-1.1deg)}to{transform:rotate(1.1deg)}}
@keyframes across{${across}}
@keyframes up{${up}}
@keyframes squash{0%,100%{transform:scale(1.14,.84)}22%{transform:scale(.93,1.08)}55%{transform:none}85%{transform:scale(.95,1.06)}}
@keyframes lean{0%,100%{transform:none}4%,46%{transform:rotate(9deg)}50%{transform:none}54%,96%{transform:rotate(-9deg)}}
@keyframes twinkle{0%,100%{transform:none}50%{transform:scale(.62) rotate(45deg)}}
${give}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.star{display:none}}
`.trim().replace(/\n/g, "");
  // The happy face of components/mascot.tsx. The star stands on its lowest points, in the middle.
  const face = `<g fill="none" stroke="#231F20" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M70 98q9-13 18 0M112 98q9-13 18 0"/><path d="M90 109q10 16 20 0z" fill="#231F20" stroke-width="5"/></g><g fill="#FF9EC4"><circle cx="63" cy="110" r="8"/><circle cx="137" cy="110" r="8"/></g>`;
  const mascot = `<g class="star across"><g class="up"><g class="squash"><g class="lean"><g transform="scale(${STAR}) translate(-100 -182)"><path d="${star}" fill="#FFF200" stroke="#FFF" stroke-width="22" stroke-linejoin="round"/><path d="${star}" fill="#FFF200" stroke="#00401E" stroke-width="10" stroke-linejoin="round"/>${face}</g></g></g></g></g>`;
  const [x, y, w, h] = open.match(/viewBox="([^"]+)"/)[1].split(" ").map(Number);
  const above = 76; // Room for the star.
  const view = [x - 14, y - above, w + 28, h + above + 10].map((n) => Number(n.toFixed(1)));
  const svg = `${open.replace(/viewBox="[^"]+"/, `viewBox="${view.join(" ")}"`)}<style>${style}</style><g class="rock">${base}`
    + letters.map((d, i) => `<path class="letter" style="animation-name:g${i}" fill="${PINK}" fill-rule="evenodd"${letterLook} d="${d}"/>`).join("")
    + stars.map((d, i) => `<path class="twinkle" style="--i:${i}" fill="${YELLOW}"${starLook} d="${d}"/>`).join("")
    + `${mascot}</g></svg>\n`;
  await writeFile(new URL("../public/logo-loading.svg", import.meta.url), svg);
  console.log(`logo-loading.svg: ${Math.round(svg.length / 1024)} KB, ${view[2]} by ${view[3]}`);
}

for (const name of ["logo", "logo-small"]) {
  const file = new URL(`../public/${name}.svg`, import.meta.url);
  // A file already written the short way has small letters in its paths, and stays as it is.
  const still = (await readFile(file, "utf8")).replace(/ d="([^"]*)"/g, (all, d) => (/[a-z]/.test(d) ? all : ` d="${shorter(d)}"`));
  await writeFile(file, still);
  const [open] = still.match(/^<svg[^>]*>/);
  const paths = [...still.matchAll(/<path d="([^"]*)" fill="([^"]*)"([^>]*)\/>/g)];
  const pieces = (color) => paths.find((p) => p[2] === color)[1].split(/(?=M)/);
  // Anything else set on the original shape, such as an outline.
  const extra = (color) => paths.find((p) => p[2] === color)[3].replace(/ fill-rule="[^"]*"/, "");
  const letters = [];
  pieces(PINK).forEach((d, i) => { const at = HOLES[i] ?? i; letters[at] = (letters[at] ?? "") + d; });
  const stars = pieces(YELLOW);
  if (letters.length !== 8 || stars.length !== 2) throw new Error(`${name}.svg is not drawn the way this script expects.`);

  const base = paths.filter((p) => p[2] !== PINK && p[2] !== YELLOW).map((p) => p[0]).join("");
  const moving = `${open}<style>${css}</style><g class="base">${base}</g>`
    + letters.map((d, i) => `<path class="letter" style="--i:${i}" fill="${PINK}" fill-rule="evenodd"${extra(PINK)} d="${d}"/>`).join("")
    + stars.map((d, i) => `<g class="pop" style="--i:${i}"><path class="twinkle" style="--i:${i}" fill="${YELLOW}"${extra(YELLOW)} d="${d}"/></g>`).join("")
    // The small star in the first O, moved and made white. Its middle is at 216.5, 140.5.
    + glints.map(([x, y, size, delay]) => `<g transform="translate(${x} ${y}) scale(${size}) translate(-216.5 -140.5)"><path class="glint" style="--d:${delay}s" fill="#FFFFFF" d="${stars[0]}"/></g>`).join("")
    + "</svg>\n";
  await writeFile(new URL(`../public/${name}-moving.svg`, import.meta.url), moving);
  console.log(`${name}-moving.svg: ${Math.round(moving.length / 1024)} KB`);
  if (name === "logo-small") await loading(open, base, letters, stars, extra(PINK), extra(YELLOW));
}
