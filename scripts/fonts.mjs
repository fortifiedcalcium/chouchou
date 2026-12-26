// Makes the Korean and Japanese font files. Full ones are several MB, so this keeps only the letters the site uses.
// Run `npm run fonts` after changing Korean or Japanese text. A letter that is missing shows in the device's own font.
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import subsetFont from "subset-font";
import { lettersIn } from "./letters.mjs";

const FONTS = "https://raw.githubusercontent.com/google/fonts/main/ofl"; // All under the SIL Open Font License.
const wanted = [
  { family: "Chouchou Korean", file: "korean", from: "notosanskr/NotoSansKR%5Bwght%5D.ttf", weight: "400 700", lang: "ko", axes: { wght: { min: 400, max: 700 } } },
  { family: "Chouchou Korean Display", file: "korean-display", from: "blackhansans/BlackHanSans-Regular.ttf", weight: "400", lang: "ko" },
  { family: "Chouchou Japanese", file: "japanese", from: "mplusrounded1c/MPLUSRounded1c-Medium.ttf", weight: "400", lang: "ja" },
  { family: "Chouchou Japanese", file: "japanese-bold", from: "mplusrounded1c/MPLUSRounded1c-Bold.ttf", weight: "700", lang: "ja" },
  { family: "Chouchou Japanese Display", file: "japanese-display", from: "delagothicone/DelaGothicOne-Regular.ttf", weight: "400", lang: "ja" },
];
const src = new URL("../src/", import.meta.url);
const text = await lettersIn(fileURLToPath(src));

// Each font is cut in three, and a phone downloads only the parts a page needs: the letters of the main pages,
// the ones the group and member pages add, and the rest. Which letters those are is read from the live site.
const SITE = "https://mychouchou.pages.dev";
const lettersAt = async (paths) => {
  const found = new Set();
  for (let i = 0; i < paths.length; i += 12) await Promise.all(paths.slice(i, i + 12).map(async (path) => {
    const response = await fetch(SITE + path);
    if (!response.ok) throw new Error(`${path}: ${response.status}`);
    for (const c of (await response.text()).replace(/<script.*?<\/script>/gs, "").replace(/<[^>]+>/g, "")) found.add(c);
  }));
  return found;
};
const parts = {};
for (const lang of ["ko", "ja"]) {
  const groups = [...new Set([...(await (await fetch(`${SITE}/groups`)).text()).matchAll(/"\/groups\/([a-z-]+)"/g)].map((m) => m[1]))];
  const main = await lettersAt(["", "/groups", "/birthdays", "/poll", "/stickers", "/search", "/account"].map((p) => `/${lang}${p}`));
  const inside = await lettersAt(groups.map((g) => `/${lang}/groups/${g}`));
  const all = [...text[lang]];
  parts[lang] = [all.filter((c) => main.has(c)), all.filter((c) => !main.has(c) && inside.has(c)), all.filter((c) => !main.has(c) && !inside.has(c))].map((l) => l.join(""));
  console.log(lang, groups.length, "groups,", parts[lang].map((l) => [...l].length).join(" + "), "letters");
}
// The rest comes first and names its whole script. Where two parts hold a letter, a browser takes the later one, so only the short lists are written out.
const SCRIPT = { ko: "U+1100-11ff,U+3130-318f,U+ac00-d7a3", ja: "U+3000-30ff,U+4e00-9fff" };
const range = (letters) => [...letters].map((c) => `U+${c.codePointAt(0).toString(16)}`).join(",");

const out = new URL("app/fonts/", src);
await mkdir(out, { recursive: true });
let css = "/* Made by scripts/fonts.mjs. Do not edit. */\n";
for (const { family, file, from, weight, lang, axes } of wanted) {
  const response = await fetch(`${FONTS}/${from}`);
  if (!response.ok) throw new Error(`${from}: ${response.status}`);
  const full = Buffer.from(await response.arrayBuffer());
  for (const i of [2, 1, 0]) {
    const letters = parts[lang][i];
    const font = await subsetFont(full, letters, { targetFormat: "woff2", ...(axes && { variationAxes: axes }) });
    await writeFile(new URL(`${file}-${i + 1}.woff2`, out), font);
    css += `@font-face { font-family: "${family}"; font-weight: ${weight}; font-display: swap; src: url("./${file}-${i + 1}.woff2") format("woff2"); unicode-range: ${i === 2 ? SCRIPT[lang] : range(letters)}; }\n`;
    console.log(`${file}-${i + 1}: ${[...letters].length} letters, ${Math.round(font.length / 1024)} KB`);
  }
}
await writeFile(new URL("fonts.css", out), css);
await writeFile(new URL("letters.json", out), `${JSON.stringify(text)}\n`); // The checks compare this with the text of the site.
