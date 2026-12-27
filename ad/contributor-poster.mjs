// Makes the poster that asks for contributors (ad/chouchou-contributor-poster.png), in bold color tiles like the other posters (owner's wish, 2026-12-28), with the real editing look.
// Run `node ad/contributor-poster.mjs`. The account is a stand-in and every answer comes from here, so nothing reaches the site.
import { file, open, phone, saveTiles, temp, word } from "./poster-parts.mjs";

const standIn = (team) => {
  const sent = [];
  return (page) => page.route("**/api/**", (r) => {
    const path = new URL(r.request().url()).pathname;
    if (path === "/api/me") return r.fulfill({ json: { login: true, user: { name: "Fan", email: "fan@example.com" }, saved: { follows: [], stickers: [], reminders: [], votes: {} }, asks: 0, face: null, team } });
    if (path === "/api/apply") return r.fulfill({ json: { application: null } });
    if (path === "/api/facts" || path === "/api/thanks") return r.fulfill({ json: [] });
    if (path === "/api/team/pages") return r.fulfill({ json: r.request().url().includes("about=") ? { draft: null, live: null } : { drafts: [] } });
    if (path === "/api/team") {
      if (r.request().method() === "POST") sent.unshift({ id: String(sent.length), state: "waiting", sentAt: 1, ...r.request().postDataJSON() });
      return r.fulfill({ json: { role: team, sent, adoptions: [], credits: [], named: true } });
    }
    return r.fulfill({ status: 500, json: {} });
  });
};
const closeNotices = (page) => page.evaluate(() => document.querySelectorAll("dialog[open]").forEach((d) => d.close()));

async function mascot() {
  // The star smiles once a sheet is complete.
  const page = await open("/stickers/izna", { follows: [], stickers: ["mai", "jeemin", "koko", "sarang", "jungeun", "saebi"].map((m) => `izna/${m}`), votes: {}, reminders: [], fromAccount: false });
  await page.waitForSelector("svg.mascot");
  await page.waitForTimeout(3000);
  return page.evaluate(() => document.querySelector("svg.mascot").outerHTML);
}

// Both changes only reword what the page already says, so the poster shows nothing untrue.
async function editing() {
  const page = await open("/team?page=izna/mai", null, standIn("contributor"));
  page.setDefaultTimeout(8000);
  await page.waitForTimeout(1500);
  await closeNotices(page);
  await page.waitForSelector(".page-facts li .edit-pencil");
  for (const [old, now] of [["Passed the first round", "Made it past the first round"], ["through “I-LAND 2”", "through the show “I-LAND 2”"]]) {
    const line = page.locator(".page-facts li").filter({ hasText: old });
    await line.locator(".edit-pencil").click();
    const text = await page.inputValue("#edit-text");
    await page.fill("#edit-text", text.replace(old, now));
    await page.locator(".edit-box button[type=submit]").click();
    await page.waitForFunction(() => !document.querySelector(".edit-box"));
  }
  await page.waitForTimeout(3000);
  await page.evaluate(() => { document.activeElement.blur(); const card = document.querySelector(".page-facts"); card.querySelector("dl").style.display = "none"; card.parentElement.style.visibility = "hidden"; card.style.visibility = "visible"; scrollTo(0, card.getBoundingClientRect().top + scrollY - 52); });
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${temp}/editing.png` });
}
const [star] = await Promise.all([mascot(), editing()]);

const ink = `fill="none" stroke="#00401e" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"`;
// What people can help with.
const helps = [
  ["Photos", "#ff9acb", `<rect x="8" y="16" width="104" height="88" rx="14" fill="#8cc8ff"/><circle cx="84" cy="42" r="11" fill="#fff200"/><path d="M8 88l30-32 22 22 14-13 38 36v3a14 14 0 0 1-14 14H22a14 14 0 0 1-14-14z" transform="translate(0 -14)" fill="#00a14b"/><rect x="8" y="16" width="104" height="88" rx="14" ${ink}/>`],
  ["Facts", "#b9a6ff", `<rect x="14" y="10" width="78" height="100" rx="12" fill="#fff"/><path d="M30 34h46M30 54h40M30 74h22" ${ink}/><rect x="14" y="10" width="78" height="100" rx="12" ${ink}/><path d="M66 102l5-22 34-34 17 17-34 34z" fill="#fff200"/><path d="M66 102l5-22 34-34 17 17-34 34z" ${ink}/>`],
  ["Translations", "#7fe3b0", `<path d="M18 10h54a12 12 0 0 1 12 12v32a12 12 0 0 1-12 12H40L22 82V66h-4A12 12 0 0 1 6 54V22a12 12 0 0 1 12-12z" fill="#fff"/><path d="M18 10h54a12 12 0 0 1 12 12v32a12 12 0 0 1-12 12H40L22 82V66h-4A12 12 0 0 1 6 54V22a12 12 0 0 1 12-12z" ${ink}/><path d="M58 46h46a12 12 0 0 1 12 12v30a12 12 0 0 1-12 12h-4v15L84 100H58a12 12 0 0 1-12-12V58a12 12 0 0 1 12-12z" fill="#ff9acb"/><path d="M58 46h46a12 12 0 0 1 12 12v30a12 12 0 0 1-12 12h-4v15L84 100H58a12 12 0 0 1-12-12V58a12 12 0 0 1 12-12z" ${ink}/><g style="font:400 34px Dela" fill="#00401e" text-anchor="middle"><text x="29" y="50">A</text><text x="81" y="88">Ñ</text></g>`],
  ["Fixes", "#ff8a4c", `<path d="M76 76l32 32" fill="none" stroke="#00401e" stroke-width="20" stroke-linecap="round"/><circle cx="50" cy="50" r="38" fill="#fff"/><circle cx="50" cy="50" r="38" ${ink}/><path d="M33 51l12 13 22-26" fill="none" stroke="#00a14b" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`],
];
const steps = [["Open", "the link below"], ["Sign in", "with Google"], ["Fill in", "the short form"], ["Check", "your email"]];

await saveTiles("chouchou-contributor-poster", "170px 190px 225px 225px 76px 224px 1fr / repeat(4, 270px)", `
<div class="t" style="grid-column:span 4;background:#00401e;color:#ff9acb">${word("CONTRIBUTORS", 980, 96)}</div>
<div class="t name" style="position:relative;grid-column:span 3;background:#fff200;color:#d6246e">${word("WANTED", 710, 124)}</div>
<div class="t art" style="background:#00a14b"><span style="width:160px">${star}</span></div>
<div class="screen">${phone("editing")}</div>
${helps.map(([title, color, art]) => `<div class="t help" style="background:${color}"><svg viewBox="0 0 122 122">${art}</svg><b>${title}</b></div>`).join("")}
<div class="t strip">How to join</div>
${steps.map(([title, line], i) => `<div class="t step" style="background:${["#ffddea", "#fff7fb"][i % 2]}"><i>${i + 1}</i><b>${title}</b><span>${line}</span></div>`).join("")}
<div class="t" style="background:#ff9acb;row-gap:14px">${word("18+", 190, 78)}<span style="font-size:25px;line-height:1.2">For fans who are<br>18 or older</span></div>
<div class="t end"><img src="${file("public/logo.svg")}" width="250" alt=""><p>Volunteer whenever you have time<b>mychouchou.pages.dev/apply</b><small>Fan-made. Not affiliated with any artist or agency.</small></p></div>`, `
.screen { grid-area: 3 / 1 / 5 / 3; background: #8cc8ff; padding: 24px 58px 0; } .phone { padding: 14px 14px 0; border-radius: 54px 54px 0 0; background: #fff; } .phone img { display: block; width: 100%; border-radius: 42px 42px 0 0; }
.help { row-gap: 16px; } .help svg { width: 112px; overflow: visible; } .help b, .step b { font: 400 30px/1 Dela; letter-spacing: -0.02em; }
.strip { grid-column: span 4; background: #00401e; color: #fff200; font: 400 34px/1 Dela; letter-spacing: -0.02em; }
.step i { width: 62px; height: 62px; border-radius: 50%; background: #ff9acb; font: 400 32px/62px Dela; } .step b { margin-top: 16px; } .step span { margin-top: 8px; font-size: 26px; line-height: 1.2; }
.end { grid-column: span 3; background: #fff200; grid-template-columns: auto auto; column-gap: 34px; justify-content: center; } .end p { font-size: 27px; line-height: 1.2; text-align: left; } .end b { display: block; margin: 8px 0 10px; font-size: 34px; font-weight: 800; } .end small { display: block; font-size: 18.500px; }`);
