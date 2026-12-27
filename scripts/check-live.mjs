// Looks whether the live site works, and tells the owner when it does not. GitHub runs it about every 30 minutes (.github/workflows/check-live.yml).
//   node scripts/check-live.mjs              looks and says what it sees
//   node scripts/check-live.mjs --practice   on GitHub: sends a practice alarm and closes it, to see that the email arrives
// It tells the owner with an issue on GitHub that names them, which GitHub sends by email. One when something breaks, one more when it works again.
// Issues and logs are public: write only which part does not work. It opens no page like a browser does, so it is never counted as a visit.
const SITE = process.env.SITE ?? "https://mychouchou.pages.dev";
const { GITHUB_TOKEN: token, GITHUB_REPOSITORY: repo, GITHUB_REPOSITORY_OWNER: owner, GITHUB_API_URL: api = "https://api.github.com" } = process.env;
const AGAIN = Number(process.env.AGAIN ?? 120) * 1000; // A publish or a short hiccup is over by then.
const TITLE = "The Chouchou site has a problem";

async function get(path) {
  let answer;
  try { answer = await fetch(SITE + path, { headers: { "Cache-Control": "no-cache" }, signal: AbortSignal.timeout(20_000) }); } catch (e) { throw new Error(e.name === "TimeoutError" ? "no answer in 20 seconds" : "no answer"); }
  if (!answer.ok) throw new Error(`error ${answer.status}`);
  return answer;
}
const page = (path, words) => async () => {
  const html = await (await get(path)).text();
  if (!html.includes(words) || !html.includes("</html>")) throw new Error("the page is not complete");
  return html;
};

const PARTS = {
  "Home": async () => {
    const html = await page("/", "Chouchou")();
    // Without these files a page shows but does not respond.
    const files = [...new Set(html.match(/\/_next\/static\/[^"'\\]+\.(?:js|css)/g))];
    if (!files.length) throw new Error("the page is not complete");
    for (const file of files) await get(file).then((r) => r.arrayBuffer());
  },
  "Groups": page("/groups", "IZNA"),
  "A group page": page("/groups/izna", "IZNA"),
  "A member page": page("/groups/izna/mai", "Mai"),
  "Birthdays": page("/birthdays", "Birthdays"),
  "Stickers": page("/stickers/izna", "IZNA"),
  "The site in Korean": page("/ko", 'lang="ko"'),
  "The poll": async () => { const votes = await (await get("/api/votes?group=izna")).json(); if (typeof votes !== "object") throw new Error("no votes came back"); },
  "Photos": async () => {
    const name = (await (await get("/api/photos")).json())["group-izna"]?.split(" ")[0];
    if (!name) throw new Error("the list of photos is empty");
    const bytes = Buffer.from(await (await get(`/photos/group-izna/${name}-480.webp`)).arrayBuffer());
    if (bytes.toString("latin1", 8, 12) !== "WEBP") throw new Error("a photo did not arrive");
  },
  "Signing in": async () => { if (!(await (await get("/api/me")).json()).login) throw new Error("it is switched off"); },
};

async function look(names) {
  const all = await Promise.all(names.map((name) => PARTS[name]().then(() => null, (e) => [name, e.message])));
  return all.filter(Boolean);
}

async function github(path, body, method = body ? "POST" : "GET") {
  const answer = await fetch(`${api}/repos/${repo}/${path}`, { method, body: body && JSON.stringify(body), headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" }, signal: AbortSignal.timeout(30_000) });
  if (!answer.ok) throw new Error(`GitHub said no (${answer.status}).`);
  return answer.json();
}
const close = async (number, words) => { await github(`issues/${number}/comments`, { body: words }); await github(`issues/${number}`, { state: "closed" }, "PATCH"); };

if (process.argv[2] === "--practice") {
  const { number } = await github("issues", { title: "Practice alarm: nothing is wrong", body: `@${owner} this is only a practice. If you got this by email, the alarm of the Chouchou site works. You do not have to do anything.` });
  await close(number, "The practice is over.");
  console.log("The practice alarm was sent.");
} else {
  let broken = await look(Object.keys(PARTS));
  for (let i = 0; i < 2 && broken.length; i++) {
    console.log(`Not right: ${broken.map((b) => b.join(", ")).join("; ")}. Looking again in ${AGAIN / 1000} seconds.`);
    await new Promise((ok) => setTimeout(ok, AGAIN));
    broken = await look(broken.map(([name]) => name));
  }
  console.log(broken.length ? `These do not work:\n${broken.map((b) => `- ${b.join(": ")}`).join("\n")}` : `All ${Object.keys(PARTS).length} parts work.`);
  if (repo) { // Only on GitHub.
    // Anyone can open an issue here, so only the ones this job wrote count.
    const open = (await github("issues?state=open&creator=github-actions%5Bbot%5D&per_page=100")).find((x) => x.title === TITLE && x.user.login === "github-actions[bot]");
    if (broken.length && !open) {
      await github("issues", { title: TITLE, body: `@${owner} this does not work on ${SITE} right now:\n\n${broken.map(([name, why]) => `- **${name}**: ${why}`).join("\n")}\n\nIt was tried three times. What to do:\n1. Open ${SITE} on your phone and see if it works for you.\n2. If it does not, open Claude and say: "The Chouchou site has a problem, please fix it."\n\nYou get one more message when it works again.` });
      console.log("The owner was told.");
    }
    if (!broken.length && open) { await close(open.number, `@${owner} everything on ${SITE} works again. You do not have to do anything.`); console.log("The owner was told that it works again."); }
  }
}
