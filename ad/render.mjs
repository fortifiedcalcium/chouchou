// Last step of the ad: draws every frame and joins them with the sound. `node ad/render.mjs out.mp4`, or `--stills out-folder 0.5 3 ...`
// `FILM=demo` in front of it draws the holiday demo (demo-stage.html) instead.
import { spawn } from "node:child_process";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright");
const here = (f) => fileURLToPath(new URL(f, import.meta.url));
const star = /STAR_24 =\s*"([^"]+)"/.exec(await readFile(here("../src/components/art.tsx"), "utf8"))[1];
const json = async (n) => JSON.parse(await readFile(here(`art/${n}.json`), "utf8"));
// The Anthracite logo in one color, as the site shows it. Its shape is untouched.
const maker = (await readFile(here("../public/anthracite.svg"), "utf8")).replace(/<\?xml.*?\?>/, "").replace(/<defs>[\s\S]*?<\/defs>/, "").replace("<svg ", '<svg style="display:block;width:100%" fill="currentColor" ');
const demo = process.env.FILM === "demo";
const given = { AD_star: star, AD_maker: maker, ...(demo ? { AD_art: await json("demo/art"), AD_christmas: await json("demo/christmas"), AD_party: await json("demo/party") } : { AD_art: await json("art"), AD_boxes: await json("boxes") }) };
const browser = await chromium.launch();
async function open() {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on("pageerror", (e) => { console.error(e.message); process.exit(1); });
  await page.addInitScript((g) => Object.assign(window, g), given);
  await page.goto(new URL(demo ? "demo-stage.html" : "stage.html", import.meta.url).href);
  await page.waitForFunction("window.READY", null, { timeout: 20000 });
  return page;
}
const FPS = 60;
if (process.argv[2] === "--stills") {
  const page = await open();
  for (const t of process.argv.slice(4)) { await page.evaluate((x) => draw(x), +t); await page.screenshot({ path: `${process.argv[3]}/s${(+t).toFixed(2).padStart(5, "0")}.jpg`, type: "jpeg", quality: 85 }); }
} else {
  const pages = await Promise.all([1, 2, 3, 4].map(open));
  const total = FPS * (await pages[0].evaluate("LENGTH"));
  const color = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"];
  const ff = spawn("ffmpeg", ["-y", "-v", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", `${FPS}`, "-i", "-", "-i", here(demo ? "demo-sound.wav" : "sound.wav"), "-vf", "scale=in_range=pc:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709,format=yuv420p", "-c:v", "libx264", "-preset", "medium", "-crf", "17", ...color, ...(demo ? ["-af", "volume=6dB,alimiter=limit=0.7:attack=4:release=70:level=false"] : []), "-c:a", "aac", "-b:a", "192k", "-t", `${total / FPS}`, "-movflags", "+faststart", process.argv[2]], { stdio: ["pipe", "inherit", "inherit"] });
  const ended = new Promise((r) => ff.on("close", r));
  // Four pages take turns, a little ahead of the encoder.
  const ready = new Map();
  let next = 0, sent = 0, wake = () => {};
  const work = async (page) => {
    while (next < total) {
      const n = next++;
      while (n - sent > 40) await new Promise((r) => setTimeout(r, 15));
      await page.evaluate((t) => draw(t), n / FPS);
      ready.set(n, await page.screenshot({ type: "jpeg", quality: 96 }));
      wake();
    }
  };
  const feed = (async () => {
    while (sent < total) {
      while (!ready.has(sent)) await new Promise((r) => { wake = r; setTimeout(r, 50); });
      if (!ff.stdin.write(ready.get(sent))) await new Promise((r) => ff.stdin.once("drain", r));
      ready.delete(sent++);
    }
    ff.stdin.end();
  })();
  await Promise.all([...pages.map(work), feed]);
  if (await ended) process.exit(1);
}
await browser.close();
