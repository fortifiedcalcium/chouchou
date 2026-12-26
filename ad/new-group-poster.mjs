// Says a group is new on Chouchou, in the style of the birthday posters: `node ad/new-group-poster.mjs enhypen`.
// The name, color, flag, debut day, members and animals come from the live site, so publish the group first. It uses no photos of members.
// With `--photo` at the end, each member's photo from the site is in the frame. Post those only if the photos may be used that way.
import { groupLook, memberPhoto, open, plain, save, SCALLOP_200, sparkles } from "./poster-parts.mjs";

const slug = process.argv[2] ?? "enhypen";
const page = await open(`/groups/${slug}`);
await page.waitForSelector(".group-from img");
const { first, debut, country, flag } = await page.evaluate((slug) => ({
  first: [...document.querySelectorAll("main a")].map((a) => a.getAttribute("href")).find((h) => h?.startsWith(`/groups/${slug}/`)),
  debut: /debuted on ([^.]+)\./.exec(document.querySelector("main").textContent)[1],
  country: document.querySelector(".group-from").textContent.trim(), flag: new URL(document.querySelector(".group-from img").getAttribute("src"), location.href).href,
}), slug);
const withPhoto = process.argv.includes("--photo");
await page.goto(new URL(first, page.url()).href);
await page.waitForSelector(".member-tabs svg");
const members = await page.evaluate(() => [...document.querySelectorAll(".member-tabs a:has(svg)")].map((a) => ({ link: a.getAttribute("href"), name: a.textContent.trim(), animal: a.querySelector("svg").outerHTML })));
const photos = new Map();
if (withPhoto) for (const { link } of members) {
  await page.goto(new URL(link, page.url()).href);
  photos.set(link, await memberPhoto(page, "480"));
}
const { group, ring, accent } = await groupLook(page, slug);
// The happy star that shows when a sticker sheet is complete.
const sheet = await open("/stickers/izna", { follows: [], stickers: ["mai", "jeemin", "koko", "sarang", "jungeun", "saebi"].map((m) => `izna/${m}`), votes: {}, reminders: [], fromAccount: false });
await sheet.waitForSelector("svg.mascot");
await sheet.waitForTimeout(3000);
const star = await sheet.evaluate(() => document.querySelector("svg.mascot").outerHTML);

if (members.length < 2 || members.some((m) => !m.name)) throw new Error("The members were not read right.");
// Two rows, the longer one on top.
const top = Math.ceil(members.length / 2);
const size = top > 4 ? 172 : top > 3 ? 204 : 232;
const row = (list) => `<div class="row">${list.map((m) => `<div class="one"><div class="seal"><svg viewBox="-12 -12 224 224"><path d="${SCALLOP_200}" fill="#fff200" stroke="#fff" stroke-width="13"/></svg>${photos.get(m.link) ?? ""}<div class="animal">${m.animal}</div></div><b>${m.name}</b></div>`).join("")}</div>`;

await save(`new-group-${slug}${withPhoto ? "-photo" : ""}`, {
  background: ring,
  headline: ["<small>SAY HELLO TO</small>", `<span id="name">${group.toUpperCase()}!</span>`],
  about: [`<span class="facts"><img src="${flag}" alt="">${country} · ${members.length} members · Debuted ${debut}</span>`, "Meet them on mychouchou.pages.dev"],
  style: `${plain} h1 { margin-top: 74px; } h1 br { display: none; } h1 small { display: block; margin: 0; } #name { display: block; width: max-content; height: 172px; margin: 0 auto; font-size: 168px; line-height: 172px; white-space: nowrap; }
.facts { white-space: nowrap; } .facts img { width: 48px; height: 36px; margin-right: 14px; border-radius: 8px; box-shadow: 0 0 0 3px #fff; vertical-align: -6px; object-fit: cover; }
.new { position: absolute; left: 74px; top: 34px; width: 156px; transform: rotate(-12deg); } .new svg { display: block; width: 100%; overflow: visible; } .new b { position: absolute; inset: 0; display: grid; place-items: center; font: 400 34px/1 Dela; letter-spacing: -0.02em; }
.hello { right: 74px; top: 34px; width: 152px; transform: rotate(6deg); } .hello svg { overflow: visible; } .eyes-open, .eyes-asleep { display: none; }
.crew { position: absolute; left: 0; right: 0; top: 556px; height: 610px; display: flex; flex-direction: column; justify-content: center; gap: 24px; } .row { display: flex; justify-content: center; gap: ${top > 4 ? 16 : 24}px; }
.one { width: ${size}px; } .one b { display: block; margin-top: 4px; font: 400 ${top > 4 ? 26 : 30}px/1.2 Dela; letter-spacing: -0.02em; white-space: nowrap; }
.seal { position: relative; } .seal > svg { display: block; width: 100%; overflow: visible; } .animal { position: absolute; inset: 0; display: grid; place-items: center; } .animal svg { position: static; display: block; width: 54%; height: auto; margin: 0; overflow: visible; }
.face { inset: 5.4%; }
${withPhoto ? ".animal { inset: auto -3% -2% auto; width: 34%; display: block; } .animal svg { width: 100%; }" : ""}`,
  picture: `${sparkles([[52, 560, 46, 12, "#fff200"], [984, 548, 44, -10, "#ffffff"], [44, 846, 34, -14, accent], [1004, 838, 34, 14, accent], [66, 1130, 38, 10, "#ffffff"], [974, 1126, 42, -8, "#fff200"]])}
<div class="new"><svg viewBox="-12 -12 224 224"><path d="${SCALLOP_200}" fill="${accent}" stroke="#fff" stroke-width="13"/></svg><b>NEW!</b></div><div class="hello">${star}</div>
<div class="crew">${row(members.slice(0, top))}${row(members.slice(top))}</div>
<script>document.fonts.ready.then(() => { const n = document.querySelector("#name"), w = n.getBoundingClientRect().width; if (w > 950) n.style.fontSize = 168 * 950 / w + "px"; const f = document.querySelector(".facts"), wide = f.getBoundingClientRect().width; if (wide > 950) f.style.zoom = 950 / wide; });</script>`,
  features: [],
});
