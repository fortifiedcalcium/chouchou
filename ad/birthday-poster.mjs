// Makes a birthday greeting for one member, in the style of the posters: `node ad/birthday-poster.mjs twice/sana`.
// Name, date, color and animal come from the live site. It uses no photos of members, only the site's own star and animals.
// With `--photo` at the end, the member's photo from the site is in the middle. Post those only if the photo may be used that way.
import { groupLook, memberPhoto, open, plain, save, SCALLOP_200, sparkles } from "./poster-parts.mjs";

const who = process.argv[2] ?? "twice/sana";
const [slug] = who.split("/");
const page = await open(`/groups/${who}`);
await page.waitForSelector(".member-tabs [aria-current] svg");
const { name, date, animal } = await page.evaluate(() => ({
  name: document.querySelector("main h1").textContent.trim(),
  date: [...document.querySelectorAll("dt")].find((x) => x.textContent === "Birthday").nextElementSibling.textContent.trim().replace(/, \d{4}$/, ""),
  animal: document.querySelector(".member-tabs [aria-current] svg").outerHTML,
}));
const withPhoto = process.argv.includes("--photo");
const photo = withPhoto && (await memberPhoto(page, "1200"));
const { group, ring, accent } = await groupLook(page, slug);
await page.goto(new URL("/birthdays", page.url()).href);
await page.waitForSelector(".birthday-stage svg.mascot");
const star = await page.evaluate(() => document.querySelector(".birthday-stage svg.mascot").outerHTML);

const bits = sparkles([[84, 520, 62, 12, "#fff200"], [952, 500, 54, -10, "#ffffff"], [196, 700, 38, 20, "#ffffff"], [890, 668, 44, 8, accent], [70, 860, 44, -14, accent], [1000, 815, 34, 14, "#fff200"], [244, 580, 32, -8, accent], [withPhoto ? 868 : 812, 566, 32, 16, "#fff200"]]);
const cake = `<svg class="cake" viewBox="0 0 220 230"><g stroke="#fff" stroke-width="16" stroke-linejoin="round"><path d="M100 40h20v50h-20zM24 90h172v100H24zM10 190h200v22H10z"/></g>
<path d="M110 6c14 16 12 30 0 30s-14-14 0-30z" fill="#fff200" stroke="#fff" stroke-width="6" paint-order="stroke"/><rect x="101" y="40" width="18" height="52" rx="5" fill="#8cc8ff"/><path d="M101 58l18-10M101 78l18-10" stroke="#fff" stroke-width="5"/>
<path d="M24 108a18 18 0 0 1 18-18h136a18 18 0 0 1 18 18v82H24z" fill="#ffddea"/><path d="M24 108a18 18 0 0 1 18-18h136a18 18 0 0 1 18 18v14c0 22-29 22-29 0 0 26-29 26-29 0 0 20-28 20-28 0 0 26-29 26-29 0 0 20-28 20-28 0 0 22-29 22-29 0z" fill="#ff9acb"/>
<path d="M24 164h172" stroke="#d6246e" stroke-width="9" stroke-linecap="butt"/><rect x="8" y="188" width="204" height="24" rx="12" fill="#00a14b"/></svg>`;

await save(`birthday-${who.replace("/", "-")}${withPhoto ? "-photo" : ""}`, {
  background: ring,
  headline: [`<small>HAPPY BIRTHDAY,</small>`, `${name.toUpperCase()}!`],
  about: [`${date} · ${group}`, "Send a cheer on mychouchou.pages.dev"],
  style: `
${plain} h1 { font-size: ${name.length > 9 ? 110 : name.length > 6 ? 136 : 168}px; }
.art { position: absolute; inset: 0; transform: translateY(18px) scale(1.13); transform-origin: 540px 560px; }
.cake, .seal, .who, .hat { position: absolute; overflow: visible; }
.seal { left: 290px; top: 552px; width: 500px; } .who { left: 400px; top: 648px; width: 280px; } .who svg, .hat svg { display: block; width: 100%; height: auto; overflow: visible; } .eyes-open, .eyes-asleep { display: none; }
.hat { left: 706px; top: 800px; width: 270px; transform: rotate(6deg); } .cake { left: 128px; top: 838px; width: 220px; }
.face { left: 317px; top: 579px; width: 446px; height: 446px; }
${withPhoto ? ".who { left: 668px; top: 556px; width: 118px; transform: rotate(8deg); }" : ""}`,
  picture: `${bits}<div class="art"><svg class="seal" viewBox="-12 -12 224 224"><path d="${SCALLOP_200}" fill="#fff200" stroke="#ffffff" stroke-width="10"/></svg>${photo || ""}<div class="who">${animal}</div>${cake}<div class="hat">${star}</div></div>`,
  features: [],
});
