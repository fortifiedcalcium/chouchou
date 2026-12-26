// Makes the poster (ad/chouchou-poster.png) from the live site: real screens, the real logo, star and icons.
// Run `node ad/poster.mjs`. It needs Playwright with Chromium, like the ad. The picture is not saved in the project.
import { open, phone, save, temp } from "./poster-parts.mjs";

// A fan's own view, kept in this browser only. Votes and other people's numbers are never made up.
const mine = { follows: ["izna"], stickers: ["mai", "jeemin", "koko", "sarang", "jungeun", "saebi"].map((m) => `izna/${m}`), votes: {}, reminders: [], fromAccount: false };
async function screen(name, path) {
  const page = await open(path, mine);
  await page.waitForSelector(".photo-img");
  await page.waitForTimeout(3000);
  // "4 days to go" is wrong a day later, and a poster stays up for longer.
  await page.evaluate(() => { const when = document.querySelector(".birthday-when"); if (when) when.textContent = when.firstChild.textContent; });
  await page.screenshot({ path: `${temp}/${name}.png` });
  return page.evaluate(() => ({
    star: document.querySelector("svg.mascot").outerHTML,
    icons: Object.fromEntries([...document.querySelectorAll(".bottom-menu a")].map((a) => [a.getAttribute("href"), a.querySelector("svg").outerHTML])),
  }));
}
const [art] = await Promise.all([screen("stickers", "/stickers/izna"), screen("birthdays", "/birthdays")]);

await save("chouchou-poster", {
  background: "#ff9acb",
  headline: ["MEET YOUR", "FAVORITE ONE"],
  about: ["A fan-made home for girl groups and boy groups, from anywhere.", "Chouchou is French for “the favorite one”."],
  style: `
.phones { gap: 32px; } .phone { width: 424px; }
.hello { left: 442px; top: 700px; width: 196px; transform: rotate(-6deg); }`,
  picture: `<div class="phones">${phone("stickers")}${phone("birthdays")}</div><div class="hello">${art.star}</div>`,
  features: [
    [art.icons["/groups"], "Meet", "every member"], [art.icons["/stickers"], "Collect", "them as stickers"],
    [art.icons["/poll"], "Vote", "for your favorite"], [art.icons["/birthdays"], "Celebrate", "their birthdays"],
  ],
});
