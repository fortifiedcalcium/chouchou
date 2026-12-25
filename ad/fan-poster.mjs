// Makes the fan card poster (ad/chouchou-fan-poster.png). The cards are drawn by the live site itself, for three made-up fans.
// Run `node ad/fan-poster.mjs`. It uses no photos of members. The QR codes open the scanner's own fan card.
import { open, save } from "./poster-parts.mjs";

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
  return picture;
}

async function star() {
  const page = await open("/stickers");
  await page.waitForSelector("svg.mascot");
  return page.evaluate(() => {
    const svg = document.querySelector("svg.mascot");
    return { hello: svg.outerHTML, heart: document.querySelector('.bottom-menu a[href="/poll"] svg').outerHTML };
  });
}
const [art, ...cards] = await Promise.all([star(), ...fans.map(card)]);
const icon = (path) => `<svg viewBox="0 0 24 24"><path d="${path}"/></svg>`;

await save("chouchou-fan-poster", {
  background: "#fff200",
  headline: ["YOUR FAN CARD,", "YOUR STYLE"],
  about: ["Dress it up, share your code and make fan friends.", "Your card stays private until you share it."],
  style: `
.card { position: absolute; border-radius: 42px; } .card img { display: block; width: 100%; border-radius: inherit; }
.left { left: 116px; top: 478px; width: 312px; transform: rotate(-9deg); } .right { right: 116px; top: 478px; width: 312px; transform: rotate(9deg); }
.front { left: 365px; top: 437px; width: 350px; }`,
  picture: `<div class="card left"><img src="${cards[0]}"></div><div class="card right"><img src="${cards[2]}"></div><div class="card front"><img src="${cards[1]}"></div>`,
  features: [
    [icon("M12 3c4 5 6.500 8 6.500 11.500a6.500 6.500 0 0 1-13 0C5.500 11 8 8 12 3z"), "Color", "pick one of six"],
    [icon("M3 18V7l5 4 4-7 4 7 5-4v11z"), "Outfit", "bow, crown and more"],
    [art.heart, "Favorite", "show who you love"],
    [icon("M4 5h16v11h-9l-5 4v-4H4z"), "Your line", "pick a ready-made one"],
  ],
});
