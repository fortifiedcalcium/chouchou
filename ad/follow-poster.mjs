// Says Chouchou is on Facebook and Instagram, in the style of the birthday posters: `node ad/follow-poster.mjs` saves ad/follow-us.png.
// The star and animals come from the live site. No photos of members.
import { open, plain, save, sparkles } from "./poster-parts.mjs";

const page = await open("/groups/bts/rm");
await page.waitForSelector(".member-tabs a svg");
const animals = await page.evaluate(() => {
  const seen = new Map();
  for (const s of document.querySelectorAll(".member-tabs a svg")) { const kind = /animal-([a-z]+)/.exec(s.getAttribute("class"))[1]; if (!seen.has(kind)) seen.set(kind, s.outerHTML); }
  return [...seen.values()].slice(0, 4);
});
const sheet = await open("/stickers/izna", { follows: [], stickers: ["mai", "jeemin", "koko", "sarang", "jungeun", "saebi"].map((m) => `izna/${m}`), votes: {}, reminders: [], fromAccount: false });
await sheet.waitForSelector("svg.mascot");
await sheet.waitForTimeout(3000);
const star = await sheet.evaluate(() => document.querySelector("svg.mascot").outerHTML);

// The real logos, from the simple-icons library, in their own colors. They stand alone and keep their shape, as their owners ask.
const logos = {
  facebook: ["#0866ff", "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z"],
  instagram: ["#ff0069", "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"],
};
const at = (art, x, y, width, turn) => `<div class="art" style="left:${x}px;top:${y}px;width:${width}px;transform:rotate(${turn}deg)">${art}</div>`;
const card = (logo, place, name) => `<div class="card"><svg class="logo-of" viewBox="0 0 24 24"><path fill="${logo[0]}" d="${logo[1]}"/></svg><div><span>${place}</span><b>${name}</b></div></div>`;

await save("follow-us", {
  background: "#8cc8ff",
  headline: ["COME", "FOLLOW US!"],
  about: ["Birthday greetings, new groups and more", "mychouchou.pages.dev"],
  style: `${plain} h1 { margin-top: 42px; font-size: 122px; line-height: 140px; }
.about { margin-top: 26px; } .more { bottom: 96px; }
.art { position: absolute; } .art svg { display: block; width: 100%; height: auto; overflow: visible; } .eyes-open, .eyes-asleep { display: none; }
.cards { position: absolute; left: 110px; right: 110px; top: 640px; display: grid; gap: 40px; }
.card { position: relative; display: flex; align-items: center; gap: 32px; height: 212px; padding: 0 44px 0 50px; border-radius: 106px; background: #fff; border-bottom: 10px solid #5b9fdc; text-align: left; }
.card span { display: block; font-size: 32px; font-weight: 600; line-height: 1.2; } .card b { display: block; margin-top: 4px; font: 400 52px/1.15 Dela; letter-spacing: -0.03em; white-space: nowrap; }
.logo-of { flex: none; width: 116px; height: 116px; }`,
  picture: `${sparkles([[150, 262, 56, 12, "#fff200"], [874, 256, 52, -10, "#ffffff"], [40, 590, 38, -14, "#ffffff"], [1004, 590, 38, 14, "#ffffff"], [38, 870, 38, 10, "#fff200"], [1004, 870, 36, -8, "#ff9acb"], [62, 150, 38, 8, "#ff9acb"], [980, 140, 38, -12, "#fff200"], [190, 1218, 34, 8, "#ff9acb"], [858, 1224, 34, -10, "#fff200"]])}
<div class="cards">${card(logos.facebook, "Facebook", "Chouchou")}${card(logos.instagram, "Instagram", "@mychouchou.fans")}</div>
${at(star, 790, 536, 184, 8)}${at(animals[0], 60, 1128, 124, -8)}${at(animals[1], 900, 1136, 120, 8)}`,
  features: [],
});
