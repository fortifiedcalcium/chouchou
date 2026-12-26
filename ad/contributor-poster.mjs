// Makes the poster that asks for contributors (ad/chouchou-contributor-poster.png), with the real form and the real editing look.
// Run `node ad/contributor-poster.mjs`. The account is a stand-in and every answer comes from here, so nothing reaches the site.
import { open, phone, save, temp } from "./poster-parts.mjs";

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
      return r.fulfill({ json: { role: team, sent, adoption: null, credits: [], named: true } });
    }
    return r.fulfill({ status: 500, json: {} });
  });
};
const closeNotices = (page) => page.evaluate(() => document.querySelectorAll("dialog[open]").forEach((d) => d.close()));

async function form() {
  const page = await open("/apply", null, standIn(null));
  page.setDefaultTimeout(8000);
  await page.locator('input[value="contributor"]').check();
  for (const help of ["Photos I may share", "Group and member facts", "Translating"]) await page.getByLabel(help, { exact: true }).check();
  await page.waitForTimeout(800);
  // The top of the form. The list of groups to look after is long, so the poster leaves it out.
  await page.evaluate(() => { document.activeElement.blur(); const picks = document.querySelector(".group-picks"); for (let x = picks; x && !x.matches("form, .apply-form"); x = x.parentElement) if (x.matches("fieldset") || x.parentElement.matches("form")) { x.style.display = "none"; break; } scrollTo(0, 0); });
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${temp}/apply.png` });
}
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
const [star] = await Promise.all([mascot(), form(), editing()]);
const icon = (inside) => `<svg viewBox="0 0 24 24">${inside}</svg>`;

await save("chouchou-contributor-poster", {
  background: "#8cc8ff",
  headline: ["CONTRIBUTORS", "WANTED"],
  about: ["Know your groups by heart? Help Chouchou grow.", "Volunteer whenever you have time."],
  style: `.hello { left: 470px; top: 762px; width: 140px; transform: rotate(-6deg); }`,
  picture: `<div class="phones">${phone("apply")}${phone("editing")}</div><div class="hello">${star}</div>`,
  // How to sign up. What people can help with is in the form above.
  features: [["Open", "the link below"], ["Sign in", "with Google"], ["Fill in", "the short form"], ["Check", "your email"]].map(([title, line], i) => [icon(`<circle cx="12" cy="12" r="11" fill="#ff9acb" stroke="none"/><text x="12" y="16.600" text-anchor="middle" fill="currentColor" stroke="none" style="font: 400 13px Dela">${i + 1}</text>`), title, line]),
  call: ["How to join", "For fans who are 18 or older"],
  address: "mychouchou.pages.dev/apply",
});
