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

const out = new URL("app/fonts/", src);
await mkdir(out, { recursive: true });
let css = "/* Made by scripts/fonts.mjs. Do not edit. */\n";
for (const { family, file, from, weight, lang, axes } of wanted) {
  const response = await fetch(`${FONTS}/${from}`);
  if (!response.ok) throw new Error(`${from}: ${response.status}`);
  const font = await subsetFont(Buffer.from(await response.arrayBuffer()), text[lang], { targetFormat: "woff2", ...(axes && { variationAxes: axes }) });
  await writeFile(new URL(`${file}.woff2`, out), font);
  css += `@font-face { font-family: "${family}"; font-weight: ${weight}; font-display: swap; src: url("./${file}.woff2") format("woff2"); }\n`;
  console.log(`${file}: ${text[lang].length} letters, ${Math.round(font.length / 1024)} KB`);
}
await writeFile(new URL("fonts.css", out), css);
await writeFile(new URL("letters.json", out), `${JSON.stringify(text)}\n`); // The checks compare this with the text of the site.
