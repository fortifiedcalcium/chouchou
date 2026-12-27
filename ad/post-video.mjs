// Posts one film to the Facebook Page and, as a reel, to Instagram. Started by hand on GitHub (.github/workflows/video.yml), when the owner asks.
//   node ad/post-video.mjs holidays <blob>
// Films are not saved in the repo. <blob> is the file's id on GitHub, where it sits on a working branch for a moment: see ad/README.md.
// Safe to run again: it skips a place where the film is up already.
import { connect, videoToFacebook, videoToInstagram } from "./meta.mjs";

const FILMS = {
  holidays: {
    cover: 1500,
    caption: "Chouchou is dressed up for the holidays 🎄✨ Peel your favorite's sticker, stick it on your sheet, and come back on December 31 for the New Year look!\nmychouchou.pages.dev\n\n#Chouchou #IZNA #TWICE #GirlGroups #BoyGroups #HappyNewYear2027",
  },
};
const [, , name, blob] = process.argv;
const film = FILMS[name];
if (!film || !/^[0-9a-f]{40}$/.test(blob ?? "")) throw new Error("Say which film, and its file on GitHub.");

const file = await fetch(`${process.env.GITHUB_API ?? "https://api.github.com"}/repos/${process.env.GITHUB_REPOSITORY}/git/blobs/${blob}`, { headers: { Accept: "application/vnd.github.raw+json", Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }, signal: AbortSignal.timeout(120_000) });
if (!file.ok) throw new Error(`GitHub did not give the film (${file.status}).`);
const bytes = Buffer.from(await file.arrayBuffer());
if (bytes.toString("latin1", 4, 8) !== "ftyp") throw new Error("That file is not an MP4 film.");
const video = new Blob([bytes], { type: "video/mp4" });
console.log(`The film is ${(bytes.length / 1e6).toFixed(1)} MB.`);

const { page, facebook, instagram } = await connect();
const first = film.caption.split("\n")[0];
for (const [where, posts, send] of [["Facebook", facebook, () => videoToFacebook(page, video, film.caption)], ["Instagram", instagram, () => videoToInstagram(page, video, film.caption, film.cover)]]) {
  if (posts.some((p) => (p.message ?? p.caption ?? "").startsWith(first))) { console.log(`Already on ${where}.`); continue; }
  try { await send(); console.log(`Posted on ${where}.`); } catch (e) { process.exitCode = 1; console.error(`Not on ${where}. ${e.message}`); }
}
