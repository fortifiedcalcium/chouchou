// Makes a birthday greeting for one member, in bold color tiles like the New Year poster (owner's choice, 2026-12-27): `node ad/birthday-poster.mjs twice/sana`.
// Name, date, color and animal come from the live site. It uses no photos of members, only the site's own star and animals.
// With `--photo` at the end, the member's photo from the site is on it. Post those only if the photo may be used that way.
import { brand, groupLook, memberPhoto, open, saveTiles, STAR_24, word } from "./poster-parts.mjs";

const who = process.argv[2] ?? "twice/sana", [slug] = who.split("/"), withPhoto = process.argv.includes("--photo");
const out = `birthday-${who.replace("/", "-")}${withPhoto ? "-photo" : ""}`;
const page = await open(`/groups/${who}`);
await page.waitForSelector(".member-tabs [aria-current] svg");
const { name, date, animal } = await page.evaluate(() => ({ name: document.querySelector("main h1").textContent.trim(), date: [...document.querySelectorAll("dt")].find((x) => x.textContent === "Birthday").nextElementSibling.textContent.trim().replace(/, \d{4}$/, ""), animal: document.querySelector(".member-tabs [aria-current] svg").outerHTML }));
const photo = withPhoto && (await memberPhoto(page, "1200"));
const { group, ring } = await groupLook(page, slug);
await page.goto(new URL("/birthdays", page.url()).href);
await page.waitForSelector(".birthday-stage svg.mascot");
const star = await page.evaluate(() => document.querySelector(".birthday-stage svg.mascot").outerHTML);
const cake = `<svg class="cake" viewBox="0 0 220 230"><g stroke="#fff" stroke-width="16" stroke-linejoin="round"><path d="M100 40h20v50h-20zM24 90h172v100H24zM10 190h200v22H10z"/></g>
<path d="M110 6c14 16 12 30 0 30s-14-14 0-30z" fill="#fff200" stroke="#fff" stroke-width="6" paint-order="stroke"/><rect x="101" y="40" width="18" height="52" rx="5" fill="#8cc8ff"/><path d="M101 58l18-10M101 78l18-10" stroke="#fff" stroke-width="5"/>
<path d="M24 108a18 18 0 0 1 18-18h136a18 18 0 0 1 18 18v82H24z" fill="#ffddea"/><path d="M24 108a18 18 0 0 1 18-18h136a18 18 0 0 1 18 18v14c0 22-29 22-29 0 0 26-29 26-29 0 0 20-28 20-28 0 0 26-29 26-29 0 0 20-28 20-28 0 0 22-29 22-29 0z" fill="#ff9acb"/>
<path d="M24 164h172" stroke="#d6246e" stroke-width="9" stroke-linecap="butt"/><rect x="8" y="188" width="204" height="24" rx="12" fill="#00a14b"/></svg>`;
const [month, day] = date.split(" ");
await saveTiles(out, "repeat(5, 270px) / repeat(4, 270px)", `<div class="t" style="grid-column:span 3;background:#00401e;color:#ff9acb;row-gap:22px">${word("HAPPY", 700, 88)}${word("BIRTHDAY", 700, 88)}</div>
<div class="t art" style="background:#ff8a4c"><span style="width:190px;margin-bottom:-4px">${cake}</span></div>
${photo ? `<div style="grid-area:2/1/4/3;background:#fff">${photo}</div>` : `<div class="t art" style="grid-area:2/1/4/3;background:#ff9acb"><span style="width:400px">${animal}</span></div>`}
<div class="t" style="grid-column:span 2;background:#8cc8ff;row-gap:16px">${word(month.toUpperCase(), 440, 50)}${word(day, 440, 128)}</div>
<div class="t art" style="background:#00a14b"><span style="width:200px;margin-top:34px">${star}</span></div>
<div class="t art" style="background:#b9a6ff"><span style="width:${photo ? 190 : 150}px">${photo ? animal : `<svg viewBox="0 0 24 24"><path d="${STAR_24}" fill="#fff7fb"/></svg>`}</span></div>
<div class="t name" style="position:relative;grid-column:span 4;background:#fff200;color:#d6246e">${word(name.toUpperCase(), 960, 176)}</div>
<div class="t" style="grid-column:span 2;background:${ring}">${word(group, 420, 84)}</div>
${brand("Send a cheer on")}`);
