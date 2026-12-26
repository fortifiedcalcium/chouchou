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
}
