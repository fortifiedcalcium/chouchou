// Things that are easy to forget: fonts, preview pictures, both copies of a page, the key on every upload address, the database.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { LANGS } from "@/lib/i18n/lang";
import { VERSION } from "@/lib/version";
import { cards } from "../scripts/preview-cards";
import { lettersIn } from "../scripts/letters.mjs";

const read = (path: string) => readFileSync(path, "utf8");
const find = (folder: string, name: string) => readdirSync(folder, { recursive: true, encoding: "utf8" }).filter((f) => f === name || f.endsWith(`/${name}`)).map((f) => f.slice(0, -name.length));

test("the font files have every Korean and Japanese letter", async () => {
  const made = JSON.parse(read("src/app/fonts/letters.json")) as Record<"ko" | "ja", string>;
  const used = await lettersIn("src/");
  for (const lang of ["ko", "ja"] as const) assert.deepEqual([...used[lang]].filter((c) => !made[lang].includes(c)), [], "Run `npm run fonts`");
});

test("the version is the same everywhere, and every language has its flag", () => {
  assert.equal(JSON.parse(read("package.json")).version, `${VERSION}.0`);
  assert.match(read("CHANGELOG.md"), new RegExp(`^## ${VERSION.replace(".", "\\.")} `, "m"));
  for (const lang of LANGS) assert.ok(existsSync(`public/flags/${lang}.svg`), lang);
});

test("the link preview pictures are up to date", () => {
  const made = JSON.parse(read("scripts/previews.json")) as Record<string, string>;
  for (const { lang, name, html } of cards("/")) {
    assert.ok(existsSync(`public/previews/${lang}/${name}.jpg`), `${lang}/${name} is missing. Run \`npm run previews\``);
    assert.equal(made[`${lang}/${name}`], createHash("sha256").update(html).digest("hex").slice(0, 16), `${lang}/${name} is old. Run \`npm run previews\``);
  }
});

test("every page exists in English and in the other languages", () => {
  const others = find("src/app/[lang]", "page.tsx").sort();
  const english = find("src/app/(en)", "page.tsx").filter((p) => p !== "admin/").sort();
  assert.deepEqual(english, others);
});

test("every team address looks up the role after the sign-in", () => {
  for (const file of find("src/app/api/team", "route.ts").map((f) => `src/app/api/team/${f}route.ts`)) {
    for (const part of read(file).split("export async function ").slice(1)) {
      const [signIn, role, data] = [part.search(/await get(User|Writer)\(request/), part.search(/await roleOf\(env, user\.id\)/), part.search(/env\.(DB|PHOTOS)|load\(env|(Work|PagePhoto|Chat)\(env/)];
      assert.ok(signIn > 0 && role > signIn && (data === -1 || data > role), `${file}: ${part.slice(0, 40)}`);
    }
  }
});

test("nobody can write without permission", () => {
  for (const folder of find("src/app/api", "route.ts")) {
    if (folder.startsWith("auth/")) continue; // Better Auth checks its own.
    for (const part of read(`src/app/api/${folder}route.ts`).split(/export async function /).slice(1)) {
      const method = /^\w+/.exec(part)![0];
      if (folder.startsWith("admin/")) assert.match(part, /const refusal = await refuse\(request, env\);\s*if \(refusal\) return refusal;/, `${method} /api/${folder} does not check the key`);
      else if (folder === "posts/") assert.match(part, /const refusal = await refuseOthers\(request, env\);\s*if \(refusal\) return refusal;/, `${method} /api/posts does not check that our own job asks`);
      else if (folder === "contact/") assert.match(part, /const refusal = refuseOtherSites\(request, env\);\s*if \(refusal\) return refusal;/, "The contact form takes messages from other sites");
      else if (method !== "GET") assert.match(part, /await getWriter\(request, env\);\s*if \(user instanceof Response\) return user;/, `${method} /api/${folder} does not check who is asking`);
    }
  }
});

test("colors come from globals.css", () => {
  // Art and Google's logo are drawings, and the fan card is a picture, so they keep their own colors.
  for (const file of readdirSync("src/components", { encoding: "utf8" }).filter((f) => f.endsWith(".tsx") && !["art.tsx", "mascot.tsx"].includes(f))) assert.doesNotMatch(read(`src/components/${file}`), /["'\s:]#[0-9a-f]{6}\b/i, file);
});

// From Apple's Human Interface Guidelines (the owner's wish, 2026-12-29).
test("text grows with the size someone chose on their device", () => {
  for (const [rule] of read("src/app/globals.css").matchAll(/(?<![-\w])font(?:-size)?:[^;}]+/g)) assert.doesNotMatch(rule.replace(/clamp\(.*|\/\d+px/, ""), /(?<![\w.])[\d.]+px/, `Write calc(16 * var(--px)): ${rule}`);
});
test("there is one way to ask before something that is hard to undo", () => {
  for (const file of readdirSync("src", { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".tsx"))) assert.doesNotMatch(read(`src/${file}`), /\bconfirm\(/, `${file}: use useAsk`);
});

test("the footer stays short", () => {
  const footer = read("src/components/footer.tsx");
  const links = [...footer.matchAll(/, "(\/[a-z]+)"\]/g)].map((m) => m[1]);
  assert.deepEqual(links, ["/about", "/fan", "/team", "/apply", "/contact", "/privacy", "/terms"], "The owner asked for a short footer");
  assert.match(footer, /ourAccounts\.map/, "Our own accounts are in the footer");
  assert.match(footer, /t\.fanMade/, "The note that the site is fan-made stays");
});

test("the database: one vote each, cheers add up, and deleting an account leaves nothing", () => {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON");
  for (const file of readdirSync("migrations").sort()) db.exec(read(`migrations/${file}`));
  for (const id of ["a", "b"]) db.exec(`INSERT INTO "user" VALUES ('${id}', 'n', '${id}@example.com', 1, NULL, 0, 0); INSERT INTO fans (user_id, code, nickname, animal) VALUES ('${id}', 'code-${id}', 'n', 'cat')`);
  const total = (cheer: string) => db.prepare("SELECT total FROM cheer_counts WHERE member_id = 'bts/v' AND cheer = ?").get(cheer)?.total;
  assert.equal(db.prepare("SELECT shared FROM fans WHERE user_id = 'a'").get()!.shared, 0, "a new card is private");

  db.exec("INSERT INTO votes VALUES ('a', 'bts', 'bts/v')");
  assert.throws(() => db.exec("INSERT INTO votes VALUES ('a', 'bts', 'bts/rm')"));
  assert.throws(() => db.exec("INSERT INTO choices (user_id, list, item) VALUES ('a', 'other', 'x')"));

  for (const id of ["a", "b"]) db.exec(`INSERT INTO cheers (user_id, member_id, day, cheer) VALUES ('${id}', 'bts/v', '2026-12-30', 'love')`);
  assert.throws(() => db.exec("INSERT INTO cheers (user_id, member_id, day, cheer) VALUES ('a', 'bts/v', '2026-12-30', 'rest')"));
  assert.equal(total("love"), 2);
  db.exec("UPDATE cheers SET cheer = 'rest' WHERE user_id = 'a'");
  assert.deepEqual([total("love"), total("rest")], [1, 1]);

  db.exec("INSERT INTO friends (asker, other) VALUES ('a', 'b'); INSERT INTO blocks (user_id, blocked_id, code) VALUES ('b', 'a', 'code-a'); INSERT INTO choices (user_id, list, item) VALUES ('a', 'stickers', 'bts/v'); INSERT INTO applications (user_id, role, why) VALUES ('a', 'moderator', 'x'); INSERT INTO helpers (user_id, role) VALUES ('a', 'moderator'); INSERT INTO suggestions (id, user_id, kind, about, text) VALUES ('1', 'a', 'fact', 'bts', 'x'); INSERT INTO hidden_fans (user_id, by_user) VALUES ('b', 'a')");
  db.exec("INSERT INTO keepers (user_id, group_id, yes) VALUES ('a', 'bts', 1); INSERT INTO keepers (user_id, group_id) VALUES ('b', 'bts')");
  db.exec("UPDATE keepers SET yes = 1 WHERE user_id = 'b'; INSERT INTO keepers (user_id, group_id) VALUES ('a', 'izna')");
  assert.throws(() => db.exec("INSERT INTO keepers (user_id, group_id) VALUES ('a', 'bts')"), "each group once for each person");
  db.exec("DELETE FROM keepers WHERE user_id = 'b'; INSERT INTO page_credits VALUES ('a', 'bts', 'story', 'en')");
  assert.throws(() => db.exec("INSERT INTO page_credits VALUES ('a', 'bts', 'story', 'en')"), "each piece of work counts once");
  db.exec("INSERT INTO page_drafts (id, about, user_id, content, version) VALUES ('1', 'bts', 'a', '{}', '1'), ('2', 'bts', NULL, '{}', '1'); INSERT INTO page_photos (id, about, user_id, bytes) VALUES ('1', 'bts', 'a', 5); INSERT INTO team_messages (user_id, role, text) VALUES ('a', 'moderator', 'x')");
  assert.throws(() => db.exec("INSERT INTO page_drafts (id, about, user_id, content, version) VALUES ('3', 'bts', NULL, '{}', '1')"), "one draft for each person and page");
  db.exec("DELETE FROM page_drafts WHERE user_id IS NULL");
  assert.throws(() => db.exec("INSERT INTO posts (id, caption, facebook, instagram, due_at, bytes) VALUES ('1', 'x', 'off', 'off', 0, 1)"), "a planned post goes somewhere");
  db.exec(`DELETE FROM "user" WHERE id = 'a'`);
  for (const table of ["votes", "choices", "friends", "blocks", "applications", "helpers", "keepers", "suggestions", "page_drafts", "page_photos", "page_credits", "team_messages"]) assert.equal(db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get()!.n, 0, table);
  assert.deepEqual([total("love"), total("rest")], [1, 0]);
  assert.equal(db.prepare("SELECT by_user FROM hidden_fans WHERE user_id = 'b'").get()!.by_user, null, "a hidden name stays hidden when the moderator leaves");
});
