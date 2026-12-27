// Says a group is new on Chouchou, in bold color tiles like the birthday posters (owner's wish, 2026-12-27): `node ad/new-group-poster.mjs enhypen`.
// The name, color, flag, debut day, members and animals come from the live site, so publish the group first. It uses no photos of members.
// With `--photo` at the end, each member's photo from the site is on it. Post those only if the photos may be used that way.
import { brand, groupLook, memberPhoto, open, saveTiles, SCALLOP_200, word } from "./poster-parts.mjs";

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
  photos.set(link, await memberPhoto(page, "1200"));
}
const { group, ring } = await groupLook(page, slug);
// The happy star that shows when a sticker sheet is complete.
const sheet = await open("/stickers/izna", { follows: [], stickers: ["mai", "jeemin", "koko", "sarang", "jungeun", "saebi"].map((m) => `izna/${m}`), votes: {}, reminders: [], fromAccount: false });
await sheet.waitForSelector("svg.mascot");
await sheet.waitForTimeout(3000);
const star = await sheet.evaluate(() => document.querySelector("svg.mascot").outerHTML);

if (members.length < 2 || members.some((m) => !m.name)) throw new Error("The members were not read right.");
// Up to four members stand in one row, more in two. A space left over says NEW!
const columns = members.length < 5 ? members.length : Math.ceil(members.length / 2), rows = members.length < 5 ? 1 : 2;
const wide = 1080 / columns, tall = rows === 1 ? 500 : columns === 3 ? 388 : wide + 50;
const colors = ["#8cc8ff", "#ff9acb", "#fff200", "#b9a6ff", "#ff8a4c", "#7fe3b0"];
const crew = members.map((m, i) => `<div class="one" style="background:${colors[i % colors.length]}"><div class="pic">${photos.get(m.link) ?? ""}<div class="animal">${m.animal}</div></div><b class="t">${m.name}</b></div>`).join("");
// Photos are about square, as on the site, so no face is cut off. The other rows share the rest.
const rest = 1350 - tall * rows;
const left = columns * rows - members.length;

await saveTiles(`new-group-${slug}${withPhoto ? "-photo" : ""}`, `${rest * 0.27}px ${rest * 0.32}px ${tall * rows}px 1fr / repeat(4, 270px)`, `
<div class="t" style="grid-column:span 3;background:#00401e;color:#ff9acb">${word("SAY HELLO TO", 710, 92)}</div>
<div class="t art" style="background:#00a14b"><span style="width:${Math.min(168, rest * 0.23)}px">${star}</span></div>
<div class="t name" style="position:relative;grid-column:span 4;background:#fff200;color:#d6246e">${word(`${group.toUpperCase()}!`, 960, Math.min(160, rest * 0.225))}</div>
<div class="crew">${crew}${left ? `<div class="t new"><svg viewBox="-12 -12 224 224"><path d="${SCALLOP_200}" fill="#ff9acb" stroke="#fff" stroke-width="10"/></svg><b>${word("NEW!", wide * 0.5, 80)}</b></div>` : ""}</div>
<div class="t" style="background:${ring};row-gap:18px"><img class="flag" src="${flag}" alt=""><b style="font-size:${country.length > 12 ? 24 : 30}px">${country}</b></div>
<div class="t" style="background:${slug === "izna" ? "#b9a6ff" : "#8cc8ff"};row-gap:16px">${word("DEBUT", 200, 40)}<b style="font-size:${debut.length > 14 ? 26 : 32}px">${debut.split(", ")[0]}</b>${word(debut.split(", ")[1], 200, 46)}</div>
${brand("Meet them on", rest < 600 ? 235 : 270)}`, `
.crew { grid-column: span 4; display: grid; grid-template: repeat(${rows}, ${tall}px) / repeat(${columns}, 1fr); }
.one { display: grid; grid-template-rows: 1fr 50px; } b.t, .t > b:not([style*="29px"]) { font: 400 ${columns > 4 ? 27 : 31}px/1 Dela; letter-spacing: -0.01em; white-space: nowrap; } .pic { position: relative; min-height: 0; }
.animal { position: absolute; ${withPhoto ? `right: 8px; bottom: 8px; width: ${Math.min(74, wide * 0.27)}px;` : `inset: 0; margin: auto; width: ${Math.min(210, wide * 0.62)}px; height: ${Math.min(210, wide * 0.62)}px;`} } .animal svg { display: block; width: 100%; height: ${withPhoto ? "auto" : "100%"}; margin: 0; overflow: visible; }
.animal, .t { overflow: visible; }
.new { position: relative; background: #00a14b; } .new > svg { width: ${wide * 0.8}px; overflow: visible; } .new b { position: absolute; inset: 0; display: grid; place-items: center; transform: rotate(-10deg); }
.flag { width: 132px; height: 92px; object-fit: cover; border-radius: 14px; box-shadow: 0 0 0 6px #fff; }`);
