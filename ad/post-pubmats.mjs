// Posts the pubmats the owner planned on /admin, Posts, when it is time. GitHub runs it every 15 minutes or so (.github/workflows/posts.yml).
//   node ad/post-pubmats.mjs --due   only looks whether something should go out, and tells the workflow
//   node ad/post-pubmats.mjs         posts it, and tells the site how it went
// The site lets only this job in: GitHub signs a note for it, and src/lib/github-job.ts checks that note.
// The logs are public, so they never show captions or Meta's answers. Those are on /admin.
import { appendFile } from "node:fs/promises";
import { connect, hasKey, toFacebook, toInstagram } from "./meta.mjs";
import { isUp } from "./pubmat-words.mjs";

const SITE = process.env.SITE ?? "https://mychouchou.pages.dev";
const PLACES = { facebook: ["Facebook", toFacebook], instagram: ["Instagram", toInstagram] };

async function site(query = "", body) {
  // A note is good for a few minutes, so each visit gets a new one.
  const asked = await fetch(`${process.env.ACTIONS_ID_TOKEN_REQUEST_URL}&audience=${encodeURIComponent(SITE)}`, { headers: { Authorization: `Bearer ${process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN}` } });
  if (!asked.ok) throw new Error(`GitHub gave no note (${asked.status}).`);
  const { value } = await asked.json();
  const answer = await fetch(`${SITE}/api/posts${query}`, { method: body ? "POST" : "GET", headers: { Authorization: `Bearer ${value}`, ...(body && { "Content-Type": "application/json" }) }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(60_000) });
  if (!answer.ok) throw new Error(`The site said no (${answer.status}).`);
  return answer;
}

const { posts } = await (await site()).json();
console.log(`${posts.length} to post now.`);
if (process.argv[2] === "--due") {
  if (posts.length && !hasKey) console.log("META_TOKEN is not set yet, so nothing is posted.");
  if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `due=${posts.length > 0 && hasKey}\n`);
} else if (posts.length && hasKey) {
  const { default: sharp } = await import("sharp");
  const problems = [];
  const open = await connect().catch((e) => { problems.push(e.message); return null; });
  for (const [i, post] of posts.entries()) {
    const up = [], wrong = [...problems];
    if (open) try {
      const todo = Object.keys(PLACES).filter((place) => post[place] === "wait");
      const left = todo.filter((place) => !isUp(open[place], post));
      up.push(...todo.filter((place) => !left.includes(place)));
      if (left.length) {
        // Instagram takes only JPEG, 1440 wide at most.
        const webp = Buffer.from(await (await site(`?id=${post.id}`)).arrayBuffer());
        const jpeg = await sharp(webp).flatten({ background: "#ffffff" }).resize({ width: 1440, withoutEnlargement: true }).jpeg({ quality: 92, chromaSubsampling: "4:4:4" }).toBuffer();
        const picture = new Blob([jpeg], { type: "image/jpeg" });
        // One place failing never stops the other.
        for (const place of left) {
          const [name, send] = PLACES[place];
          try { await send(open.page, picture, post.caption); up.push(place); } catch (e) { wrong.push(`${name}: ${e.message}`); }
        }
      }
    } catch (e) { wrong.push(e.message); }
    console.log(`Post ${i + 1}: ${up.length ? `up on ${up.map((p) => PLACES[p][0]).join(" and ")}` : "not up"}${wrong.length ? ". Something went wrong: see /admin, Posts" : ""}.`);
    if (wrong.length) process.exitCode = 1;
    await site("", { id: post.id, up, problem: wrong.join(" ") });
  }
}
