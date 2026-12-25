// Step 1 of the ad: takes pictures of the real site. Start the site first (`npx next start -p 3100`).
import { existsSync, readdirSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright");
const SITE = "http://localhost:3100";
const OUT = fileURLToPath(new URL("art/", import.meta.url));
// The photos the owner uploaded, as ad/photos/<space>.webp. They are never saved in the repo.
const PHOTOS = fileURLToPath(new URL("photos/", import.meta.url));
const photos = existsSync(PHOTOS) ? readdirSync(PHOTOS).filter((f) => f.endsWith(".webp")).map((f) => f.slice(0, -5)) : [];
const TODAY = "2026-12-25T12:00:00Z"; // IZNA is the group of the week.
const JANUARY = "2027-01-18T12:00:00Z"; // The next birthday is Saebi's.
const browser = await chromium.launch();

async function open(path, { today = TODAY, ...options } = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, reducedMotion: "reduce", colorScheme: "light", ...options });
  await context.addInitScript(() => localStorage.setItem("chouchou-notice", "apply-2026-12")); // The notice in src/components/notice.tsx counts as read.
  const page = await context.newPage();
  // The same day every time, so the ad can be made again.
  await page.clock.setFixedTime(new Date(today));
  await page.route("**/api/photos", (r) => r.fulfill({ json: Object.fromEntries(photos.map((p) => [p, "ad 50 0 100"])) }));
  await page.route("**/photos/*/*", (r) => r.fulfill({ path: `${PHOTOS}${r.request().url().split("/").at(-2)}.webp`, contentType: "image/webp" }));
  await page.goto(SITE + path);
  await page.addStyleTag({ content: ".site-footer, .bottom-menu, nav[aria-label='Main'] { visibility: hidden !important; }" });
  await calm(page);
  return page;
}
/** Waits until nothing loads and the loading pop-up is gone. It shows after 0.4 seconds of waiting, so look twice. */
async function calm(page) {
  for (let i = 0; i < 2; i++) {
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(600);
    await page.waitForFunction(() => !document.querySelector("dialog[open]"));
  }
}
/** A picture with a pop-up in it must never reach the film. */
async function noPopup(page, name) {
  if (await page.locator("dialog[open]").count()) throw new Error(`${name}: a pop-up is in the picture`);
}
// Rects are measured inside the picture, in its own pixels.
const boxes = {};
async function shoot(page, name, selector, parts = {}) {
  await calm(page);
  await page.mouse.move(1, 1);
  await page.evaluate(() => document.activeElement?.blur());
  const target = page.locator(selector).first();
  await target.screenshot({ path: `${OUT}${name}.png`, omitBackground: true });
  await noPopup(page, name);
  const at = await target.boundingBox();
  boxes[`${name}.size`] = [Math.round(at.width * 3), Math.round(at.height * 3)];
  for (const [part, inside] of Object.entries(parts)) {
    boxes[`${name}.${part}`] = await Promise.all((await page.locator(inside).all()).map(async (l) => { const b = await l.boundingBox(); return [b.x - at.x, b.y - at.y, b.width, b.height].map((n) => Math.round(n * 3)); }));
  }
}
/** Until the owner adds photos, frames say "Photo". For the ad, the member's own animal fills the frame instead. */
const fillFrames = (page) => page.evaluate(() => {
  for (const frame of document.querySelectorAll(".frame")) {
    const badge = frame.querySelector(".frame-animal");
    const photo = frame.querySelector(".frame-photo");
    if (!badge || photo.querySelector(".ad-face, .photo-img")) continue;
    const face = badge.querySelector("svg").cloneNode(true);
    face.classList.add("ad-face", "is-happy");
    const size = photo.getBoundingClientRect().width * 0.66;
    face.style.cssText = `position: absolute; left: 50%; top: 50%; width: ${size}px; height: ${size}px; margin: ${-size / 2}px`;
    Object.assign(photo.style, { fontSize: "0", position: "relative" });
    photo.append(face);
    badge.style.visibility = "hidden";
  }
});
const SHEET = ".sheet";
const POLL = ".poll";

await Promise.all([
  (async () => {
    const page = await open("/stickers/izna", { viewport: { width: 390, height: 1500 } });
    for (let i = 0; i <= 6; i++) {
      if (i) { await page.getByRole("button", { name: /^Collect / }).first().click(); await page.waitForTimeout(900); await fillFrames(page); }
      await shoot(page, `sheet${i}`, SHEET, { button: `${SHEET} .btn`, frame: `${SHEET} .frame, ${SHEET} .sticker-gap` });
    }
  })(),
  (async () => {
    const page = await open("/poll/izna", { viewport: { width: 390, height: 1500 } });
    await shoot(page, "poll0", POLL, { button: `${POLL} .btn` });
    await page.getByRole("button", { name: /^Vote/ }).nth(1).click();
    await page.waitForTimeout(900);
    await shoot(page, "poll1", POLL, { button: `${POLL} .btn` });
  })(),
  (async () => {
    const page = await open("/birthdays", { today: JANUARY });
    await shoot(page, "hero0", ".birthday-hero", { button: ".birthday-hero .btn" });
    await shoot(page, "calendar", ".calendar", { day: ".calendar .is-birthday svg" });
    await page.addStyleTag({ content: ".calendar .day svg { opacity: 0 }" });
    await shoot(page, "calendar0", ".calendar");
    await page.locator(".birthday-hero-buttons button").click();
    await shoot(page, "hero1", ".birthday-hero", { button: ".birthday-hero .btn" });
  })(),
  ...[["en", "/", "light"], ["ko", "/ko", "light"], ["ja", "/ja", "light"], ["dark", "/", "dark"]].map(async ([name, path, colorScheme]) => {
    const page = await open(path, { colorScheme, viewport: { width: 390, height: 693 } });
    await fillFrames(page);
    await calm(page);
    await page.screenshot({ path: `${OUT}page-${name}.png` });
    await noPopup(page, name);
  }),
  (async () => {
    // The star and the animals, as drawings.
    const page = await open("/birthdays");
    const art = { hat: await page.locator(".birthday-hero .mascot").evaluate((e) => e.outerHTML) };
    for (const animal of ["bunny", "bear", "cat", "chick"]) art[animal] = await page.locator(`.animal-${animal}`).first().evaluate((e) => e.outerHTML);
    await page.goto(`${SITE}/stickers/txt`);
    await page.waitForTimeout(400);
    art.sad = await page.locator(".mascot").first().evaluate((e) => e.outerHTML);
    await writeFile(`${OUT}art.json`, JSON.stringify(art));
  })(),
]);
boxes.photos = photos;
await writeFile(`${OUT}boxes.json`, JSON.stringify(boxes));
await browser.close();
