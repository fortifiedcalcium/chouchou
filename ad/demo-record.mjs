// Step 1 of the holiday demo: uses the live site the way a person does, and saves every picture of the screen.
// The clock of the page stands still between two pictures, so nothing stutters. `node ad/demo-record.mjs [pictures a second]`
import { mkdir, rm, writeFile } from "node:fs/promises";
import { browser, root, SITE } from "./poster-parts.mjs";

const FPS = +(process.argv[2] ?? 60);
const OUT = `${root}ad/art/demo/`;
const TOP = 44; // The phone's own bar, drawn by the stage.
const SIZE = { width: 390, height: 800 };

async function record(name, path, day, long, act) {
  const dir = `${OUT}${name}/`;
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });
  const context = await browser.newContext({ viewport: SIZE, deviceScaleFactor: 2.5, isMobile: true, hasTouch: true, colorScheme: "light" });
  await context.addInitScript(() => localStorage.setItem("chouchou-notice", "version-1.1"));
  const page = await context.newPage();
  page.on("pageerror", (e) => console.error(name, e.message.slice(0, 200)));
  await page.route(/cloudflareinsights/, (r) => r.abort());
  // Its letters drop in on their own clock, which cannot stand still.
  await page.route("**/logo-small-moving.svg", (r) => r.fulfill({ path: `${root}public/logo-small.svg`, contentType: "image/svg+xml" }));
  await page.clock.install({ time: new Date(day) });
  const started = Date.now();
  await page.goto(SITE + path);
  await page.waitForLoadState("networkidle");
  await page.clock.pauseAt(new Date(Date.parse(day) + (Date.now() - started) + 4000));
  const cdp = await context.newCDPSession(page);
  const frames = [];
  let n = 0;
  const me = { x: 330, y: 905, down: 0 };
  const settle = async () => { await page.waitForLoadState("networkidle").catch(() => {}); await page.waitForTimeout(350); await page.waitForFunction(() => [...document.querySelectorAll("img")].every((i) => { const b = i.getBoundingClientRect(); return i.complete || b.top > innerHeight || b.bottom < 0 || b.left > innerWidth; }), null, { timeout: 8000 }).catch(() => {}); };
  /** One picture later: scripts, movements and the finger all go on by the same moment. */
  async function step() {
    const ms = Math.round(((n + 1) * 1000) / FPS) - Math.round((n * 1000) / FPS);
    await page.clock.runFor(ms);
    const theme = await page.evaluate((by) => {
      window.adNow = (window.adNow ?? 0) + by;
      for (const a of document.getAnimations()) {
        if (a.adStart === undefined) { a.adStart = window.adNow - by; a.pause(); }
        const at = window.adNow - a.adStart, end = a.effect.getComputedTiming().endTime;
        if (at >= end) a.finish(); else a.currentTime = at;
      }
      return document.documentElement.dataset.theme;
    }, ms);
    // A photo that is still on its way would show as an empty frame.
    await page.waitForFunction(() => [...document.querySelectorAll("img.photo-img")].every((i) => { const b = i.getBoundingClientRect(); return i.complete || b.top > innerHeight || b.bottom < 0 || b.left > innerWidth || !b.width; }), null, { polling: 20, timeout: 4000 }).catch(() => {});
    await page.screenshot({ path: `${dir}${String(n).padStart(4, "0")}.jpg`, type: "jpeg", quality: 92 });
    frames.push([+me.x.toFixed(1), +(me.y + TOP).toFixed(1), +me.down.toFixed(2), theme === "dark" ? 1 : 0]);
    n++;
  }
  const until = async (t) => { while (n < t * FPS - 0.01) await step(); };
  const ease = (x) => x * x * x * (10 - 15 * x + 6 * x * x);
  /** A hand moves in a slight curve, slow at both ends. */
  async function move(x, y, s, { bend = 18, each } = {}) {
    const a = { ...me }, count = Math.max(1, Math.round(s * FPS)), far = Math.hypot(x - a.x, y - a.y) || 1;
    for (let i = 1; i <= count; i++) {
      const p = ease(i / count), off = Math.sin(p * Math.PI) * Math.min(bend, far * 0.16);
      me.x = a.x + (x - a.x) * p - ((y - a.y) / far) * off;
      me.y = a.y + (y - a.y) * p + ((x - a.x) / far) * off;
      await each?.();
      await step();
    }
  }
  const press = async (to, s = 0.07) => { const from = me.down, count = Math.max(1, Math.round(s * FPS)); for (let i = 1; i <= count; i++) { me.down = from + (to - from) * (i / count); await step(); } };
  const touch = (type) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x: me.x, y: me.y }] });
  const middle = async (where) => { const b = await (typeof where === "string" ? page.locator(where).first() : where).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  async function tap(where, s = 0.45, [dx, dy] = [0, 0]) {
    const [x, y] = await middle(where);
    await move(x + dx, y + dy, s);
    await press(1); await touch("touchStart"); await step(); await touch("touchEnd"); await settle(); await press(0, 0.1);
  }
  /** The finger pushes the page, and it glides on by itself. */
  async function swipe(from, to, glide, s = 0.42, x = 285) {
    await move(x, from, 0.38); await press(1);
    const y0 = await page.evaluate(() => scrollY);
    const scroll = (y) => page.evaluate((v) => window.scrollTo({ top: v, behavior: "instant" }), y);
    await move(x + 14, to, s, { bend: 10, each: () => scroll(y0 + from - me.y) });
    const y1 = y0 + from - to, count = Math.round(0.7 * FPS);
    const lift = Math.round(0.1 * FPS) || 1;
    for (let i = 1; i <= count; i++) { me.down = Math.max(0, 1 - i / lift); me.y += (40 * 60) / FPS / 60; await scroll(y1 + glide * (1 - (1 - i / count) ** 3)); await step(); }
  }
  async function peel(i, to, s) {
    const b = await page.locator(".waiting .peel").nth(i).boundingBox();
    await move(b.x + b.width * 0.72, b.y + b.height * 0.72, 0.42);
    await press(1); await touch("touchStart");
    const go = () => touch("touchMove");
    await move(me.x - 10, me.y - 16, 0.22, { each: go });
    const [x, y] = await middle(to);
    await move(x + 14, y + 16, s, { bend: 34, each: go });
    await touch("touchEnd"); await press(0, 0.1);
  }
  const mark = {};
  await act({ page, until, move, tap, swipe, peel, middle, me, at: () => n / FPS, note: (k) => { mark[k] = +(n / FPS).toFixed(3); }, SIZE });
  if (n / FPS > long + 0.02) console.error(`${name}: ${(n / FPS).toFixed(2)} s, longer than ${long}`);
  await until(long);
  await writeFile(`${OUT}${name}.json`, JSON.stringify({ fps: FPS, frames, mark }));
  console.log(name, n, JSON.stringify(mark));
}

await mkdir(OUT, { recursive: true });
const only = process.argv[3];
await Promise.all(Object.entries({
  christmas: () => record("christmas", "/", "2026-12-27T19:30:00", 16.25, async ({ page, until, tap, swipe, peel, note }) => {
    await until(1.5);
    await swipe(640, 330, 190);
    await until(3.5);
    await tap(page.locator("main .mascot").first(), 0.45); note("tap1");
    await until(5);
    await tap(page.locator("main .mascot").first(), 0.15); note("tap2");
    await until(5.9);
    await tap("main a[href$='/stickers/izna']", 0.45); note("sheet");
    await until(7);
    await swipe(560, 400, 60, 0.3);
    await until(8.6);
    await peel(0, page.locator(".sticker-place").nth(0), 0.7); note("one");
    await until(10.6);
    await peel(0, page.locator(".sticker-place").nth(1), 0.65); note("two");
    await until(12.6);
    await swipe(300, 560, -500, 0.28);
    await until(13.9);
    await tap(".theme-switch", 0.4); note("dark");
  }),
  party: () => record("party", "/", "2027-01-01T00:00:10", 14.25, async ({ page, until, tap, swipe, note, middle }) => {
    await until(3.3);
    await swipe(640, 330, 190);
    await until(5);
    await tap(page.locator("main .mascot").first(), 0.45); note("tap1");
    await until(6.3);
    await swipe(330, 640, -600, 0.34);
    const pick = async (lang, key) => {
      await tap(".lang-switch button", 0.36);
      note(`${key}Open`);
      await tap(`.lang-menu [hreflang='${lang}'], .lang-menu a[lang='${lang}']`, 0.4); note(key);
    };
    await until(8); await pick("ko", "ko");
    await until(9.9); await pick("ja", "ja");
    await until(11.8); await pick("es", "es");
  }),
  // The star with each of its hats, and the animals, as drawings.
  art: async () => {
    const page = await browser.newPage();
    await page.route(/cloudflareinsights/, (r) => r.abort());
    await page.goto(`${SITE}/stickers/izna`);
    await page.waitForSelector(".animal-chick");
    const animals = await page.evaluate(() => Object.fromEntries(["bunny", "bear", "cat", "chick"].map((a) => { const e = document.querySelector(`.animal-${a}`); e.classList.remove("is-asleep"); e.classList.add("is-happy"); return [a, e.outerHTML]; })));
    const stars = await page.evaluate(() => {
      const star = document.querySelector("svg.mascot");
      star.querySelector(".mascot-mood").innerHTML = '<path d="M70 98q9-13 18 0M112 98q9-13 18 0" fill="none" stroke="#231F20" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M90 109q10 16 20 0z" fill="#231F20" stroke="#231F20" stroke-width="5" stroke-linejoin="round"/>';
      const dressed = (hat, only) => { const e = star.cloneNode(true); for (const g of e.querySelectorAll(".for-christmas, .for-new-year")) if (g.classList.contains(hat)) { g.removeAttribute("class"); g.removeAttribute("display"); } else g.remove(); if (only) for (const c of [...e.children]) if (c.tagName === "path" || c.classList.contains("mascot-face")) c.remove(); return e.outerHTML; };
      return { bare: dressed(""), santa: dressed("for-christmas"), party: dressed("for-new-year"), hatOnly: dressed("for-christmas", true) };
    });
    await writeFile(`${OUT}art.json`, JSON.stringify({ ...animals, ...stars }));
  },
}).filter(([k]) => !only || only.split(",").includes(k)).map(([, run]) => run()));
await browser.close();
