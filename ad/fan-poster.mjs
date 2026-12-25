// Makes the fan card poster (ad/chouchou-fan-poster.png). The cards are drawn by the live site itself, for three made-up fans.
// Run `node ad/fan-poster.mjs`. It uses no photos of members. The QR codes open the scanner's own fan card.
import { file, open, save } from "./poster-parts.mjs";

const fans = [
  { nickname: "Mochi", animal: "bear", color: "blue", wears: "headphones", says: "music", favorite: "bts/v", follows: ["bts", "txt"], stickers: 11 },
  { nickname: "Starry", animal: "bunny", color: "pink", wears: "bow", says: "collect", favorite: "izna/mai", follows: ["izna", "twice", "aespa"], stickers: 24 },
  { nickname: "Peach", animal: "cat", color: "purple", wears: "crown", says: "dance", favorite: "ive/rei", follows: ["ive", "illit"], stickers: 15 },
];
async function card({ follows, stickers, ...fan }) {
  const page = await open("/fan", null, (p) => p.route("**/api/**", (r) => {
    const path = new URL(r.request().url()).pathname;
    if (path === "/api/me") return r.fulfill({ json: { login: true, user: { name: "Fan", email: "fan@example.com" }, saved: { follows, stickers: Array.from({ length: stickers }, (_, i) => `sticker/${i}`), reminders: [], votes: {} }, asks: 0, face: null, team: null } });
    return r.fulfill({ json: path.startsWith("/api/fan") ? { fan: { ...fan, code: "", shared: true, hidden: false }, friends: [], asks: [], sent: [], blocked: [] } : {} });
  }));
  await page.waitForSelector(".fan-picture .btn:not([disabled])");
  await page.waitForTimeout(800);
  const picture = await page.evaluate(() => document.querySelector(".fan-picture canvas").toDataURL("image/png"));
  await page.locator(".fan-settings .text-button").first().click();
  const parts = await page.evaluate(() => ({
    wears: [...document.querySelectorAll(".pick-wears svg")].map((s) => s.outerHTML),
    dots: [...document.querySelectorAll(".color-dot")].map((d) => getComputedStyle(d).backgroundColor),
  }));
  return { picture, ...parts };
}

const cards = await Promise.all(fans.map(card));
const { wears, dots } = cards[1];

await save("chouchou-fan-poster", `
body { display: flow-root; background: #fff200; }
.logo { display: block; width: 236px; margin: 36px auto 0; }
h1 { margin-top: 14px; font: 400 92px/1 Dela; letter-spacing: -0.03em; }
.about { margin-top: 18px; font-size: 31px; font-weight: 600; }
.card { position: absolute; border-radius: 44px; }
.card img { display: block; width: 100%; border-radius: inherit; }
.left { left: 74px; top: 462px; width: 366px; transform: rotate(-9deg); } .right { right: 74px; top: 462px; width: 366px; transform: rotate(9deg); }
.front { left: 336px; top: 402px; width: 408px; }
.features > div > :first-child { display: flex; align-items: center; justify-content: center; height: 58px; margin-bottom: 8px; }
.features svg { width: 58px; height: 58px; overflow: visible; } .features svg + svg { margin-left: 8px; } .eyes-happy, .eyes-asleep { display: none; }
.dot { width: 26px; height: 26px; margin: 0 2px; border-radius: 50%; }
.line { height: 40px; padding: 0 16px; border-radius: 20px; background: #fff9a6; font-size: 19px; font-weight: 700; line-height: 40px; white-space: nowrap; }
.heart { fill: #ff9acb; stroke: #00401e; stroke-width: 2.4; stroke-linejoin: round; }`, `
<img class="logo" src="${file("public/logo.svg")}">
<h1>YOUR FAN CARD,<br>YOUR STYLE</h1>
<p class="about">Dress it up, share your code and make fan friends.</p>
<div class="card left"><img src="${cards[0].picture}"></div><div class="card right"><img src="${cards[2].picture}"></div><div class="card front"><img src="${cards[1].picture}"></div>`, [
  [`<div>${dots.map((color) => `<span class="dot" style="display:block;background:${color}"></span>`).join("")}</div>`, "Color", "pick one of six"],
  [`<div>${wears[1]}${wears[3]}</div>`, "Outfit", "bow, crown and more"],
  [`<div><svg viewBox="0 0 24 24"><path class="heart" d="M12 21S3 15 3 9A4.500 4.500 0 0 1 12 6.500A4.500 4.500 0 0 1 21 9C21 15 12 21 12 21Z"/></svg></div>`, "Favorite", "show who you love"],
  [`<div><span class="line">New fan here</span></div>`, "Your line", "pick a ready-made one"],
]);
