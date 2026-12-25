// Makes the link preview pictures in public/previews: one for each group and main page, in every language.
// Run `npm run previews` after changing a group's name, facts line or members. It needs Playwright with Chromium,
// which is not part of this project: `npm install --no-save playwright && npx playwright install chromium`.
import { mkdir, rm, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild"; // Comes with Wrangler.

const root = fileURLToPath(new URL("..", import.meta.url));
const temp = `${root}.next/previews`; // Not saved in the project.
await mkdir(temp, { recursive: true });
await build({ entryPoints: [`${root}scripts/preview-cards.tsx`], outfile: `${temp}/cards.cjs`, bundle: true, platform: "node", format: "cjs", jsx: "automatic", tsconfig: `${root}tsconfig.json`, logLevel: "warning" });

const require = createRequire(import.meta.url);
const { cards, PREVIEW } = require(`${temp}/cards.cjs`);
const { chromium } = require("playwright");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: PREVIEW, reducedMotion: "reduce", colorScheme: "light" });
await rm(`${root}public/previews`, { recursive: true, force: true });
for (const { lang, name, html } of cards(pathToFileURL(root).href)) {
  await writeFile(`${temp}/card.html`, html);
  await page.goto(pathToFileURL(`${temp}/card.html`).href);
  const wide = await page.evaluate(async () => {
    await document.fonts.ready;
    // Long names get smaller until they fit on one line.
    const title = document.querySelector("h1");
    for (let size = 128; title && title.scrollWidth > title.clientWidth && size > 40; size -= 4) title.style.fontSize = `${size}px`;
    return document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight;
  });
  if (wide) throw new Error(`${lang}/${name} does not fit`);
  await mkdir(`${root}public/previews/${lang}`, { recursive: true });
  await page.screenshot({ path: `${root}public/previews/${lang}/${name}.jpg`, type: "jpeg", quality: 88 });
}
await browser.close();
// The checks compare this with the pictures the site would make now.
const madeFrom = Object.fromEntries(cards("/").map(({ lang, name, html }) => [`${lang}/${name}`, createHash("sha256").update(html).digest("hex").slice(0, 16)]));
await writeFile(`${root}scripts/previews.json`, `${JSON.stringify(madeFrom, null, 2)}\n`);
