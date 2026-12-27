// Runs real server addresses against a real, empty database: what other people can see and do.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { test } from "node:test";
import { signedIn } from "./stand-ins/auth";
import * as applications from "@/app/api/admin/applications/route";
import * as messages from "@/app/api/admin/messages/route";
import * as apply from "@/app/api/apply/route";
import * as contact from "@/app/api/contact/route";
import * as keepers from "@/app/api/keepers/route";
import * as mine from "@/app/api/fan/route";
import * as card from "@/app/api/fan/[code]/route";
import * as photo from "@/app/photos/[slot]/[file]/route";
import { MOST } from "@/lib/contact-rules";
import type { Adoptions, Keepers } from "@/lib/adopt-rules";
import type { MyFan } from "@/lib/fan-rules";

const SITE = "https://chouchou.test";
const db = new DatabaseSync(":memory:");
for (const file of readdirSync("migrations").sort()) db.exec(readFileSync(`migrations/${file}`, "utf8"));
db.exec("PRAGMA foreign_keys = ON");

/** The part of D1 the site uses, on top of SQLite. */
const statement = (sql: string, values: SQLInputValue[] = []) => {
  const given = (/\?\d/.test(sql) ? [Object.fromEntries(values.map((v, i) => [`?${i + 1}`, v]))] : values) as SQLInputValue[];
  return {
    bind: (...v: SQLInputValue[]) => statement(sql, v),
    first: async () => db.prepare(sql).get(...given) ?? null,
    all: async () => ({ results: db.prepare(sql).all(...given) }),
    run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...given).changes) } }),
  };
};
const env = { SITE_URL: SITE, ADMIN_KEY: "key", DB: { prepare: (sql: string) => statement(sql), batch: (list: ReturnType<typeof statement>[]) => Promise.all(list.map((s) => s.all())) } };
(globalThis as Record<symbol, unknown>)[Symbol.for("__cloudflare-context__")] = { env, ctx: {}, cf: {} };

const post = (body: object, headers: Record<string, string> = { origin: SITE }) => {
  const text = JSON.stringify(body);
  return new Request(SITE, { method: "POST", headers: { "content-length": String(text.length), ...headers }, body: text });
};
const as = (id: string | null) => { signedIn.id = id; };
const at = (code: string) => ({ params: Promise.resolve({ code }) });
const look = async (who: string | null, code: string) => { as(who); return card.GET(new Request(SITE), at(code)); };
const act = async (who: string, code: string, action: string) => { as(who); return card.POST(post({ action }), at(code)); };
const change = async (who: string, body: object) => { as(who); return ((await (await mine.POST(post(body))).json()) as MyFan).fan!; };
const list = async (who: string) => { as(who); return (await (await mine.GET(new Request(SITE))).json()) as MyFan; };
const style = { color: "pink", wears: "none", says: "none", favorite: null };

let people = 0;
/** A new fan with a card. */
async function fan(nickname: string, shared: boolean) {
  const id = `fan-${++people}`;
  db.prepare(`INSERT INTO "user" VALUES (?, 'Real Name', ?, 1, NULL, 0, 0)`).run(id, `${id}@example.com`);
  await change(id, { nickname, animal: "cat", ...style });
  return { id, code: (await change(id, { shared })).code };
}

test("a private card stays closed, whatever someone with its code tries", async () => {
  const [sunny, other] = [await fan("Sunny", false), await fan("Other", true)];
  assert.equal((await look(other.id, sunny.code)).status, 404);
  assert.equal((await look(null, sunny.code)).status, 404);
  for (const action of ["block", "add"]) {
    const answer = await act(other.id, sunny.code, action);
    assert.equal(answer.status, 404, action);
    assert.doesNotMatch(await answer.text(), /Sunny/);
  }
  assert.doesNotMatch(JSON.stringify([await list(other.id), await (await act(other.id, sunny.code, "remove")).json(), await (await act(other.id, sunny.code, "unblock")).json()]), /Sunny/);
});

test("a block never leads to someone's new name or new code, and can be undone", async () => {
  const [sunny, other] = [await fan("Sunny", true), await fan("Other", true)];
  assert.equal((await act(other.id, sunny.code, "block")).status, 200);
  const code = (await change(sunny.id, { newCode: true })).code;
  await change(sunny.id, { nickname: "Moonlight", animal: "bear", ...style });
  const { blocked } = await list(other.id);
  assert.deepEqual(blocked, [{ code: sunny.code, nickname: "Sunny", animal: "cat", color: "pink", wears: "none", shared: false }]);
  // Blocked both ways, also with the new code.
  assert.equal((await look(other.id, code)).status, 404);
  assert.equal((await look(sunny.id, other.code)).status, 404);
  assert.equal((await act(sunny.id, other.code, "add")).status, 404);
  const after = (await (await act(other.id, sunny.code, "unblock")).json()) as MyFan;
  assert.deepEqual(after.blocked, []);
  assert.doesNotMatch(JSON.stringify(after), new RegExp(`Moonlight|${code}`));
  assert.equal((await look(sunny.id, other.code)).status, 200);
});

test("someone who was blocked cannot block back to learn more", async () => {
  const [sunny, other] = [await fan("Sunny", true), await fan("Other", true)];
  await act(sunny.id, other.code, "block");
  assert.equal((await act(other.id, sunny.code, "block")).status, 404);
});

test("a request without an answer does not lead to a new code or a name that is private by now, and friends stay", async () => {
  const [sunny, asker, friend] = [await fan("Sunny", true), await fan("Asker", true), await fan("Friend", true)];
  await act(asker.id, sunny.code, "add");
  await act(friend.id, sunny.code, "add");
  await act(sunny.id, friend.code, "add");
  await change(sunny.id, { shared: false });
  await change(sunny.id, { nickname: "Moonlight", animal: "cat", ...style });
  assert.equal((await list(asker.id)).sent[0].nickname, null);
  const code = (await change(sunny.id, { newCode: true })).code;
  assert.deepEqual((await list(asker.id)).sent, []);
  assert.deepEqual((await list(friend.id)).friends.map((f) => f.code), [code]);
  // Someone who asked can still be blocked from the list, and their card may be private.
  await act(asker.id, friend.code, "add");
  await change(asker.id, { shared: false });
  assert.equal((await act(friend.id, asker.code, "block")).status, 200);
  assert.equal((await list(friend.id)).blocked[0].nickname, "Asker");
});

test("someone who asked learns no new name by blocking, once the card is private", async () => {
  const [sunny, other] = [await fan("Sunny", true), await fan("Other", true)];
  await act(other.id, sunny.code, "add");
  await change(sunny.id, { shared: false });
  await change(sunny.id, { nickname: "Moonlight", animal: "cat", ...style });
  assert.doesNotMatch(await (await act(other.id, sunny.code, "block")).text(), /Moonlight/);
  assert.equal((await list(other.id)).blocked.length, 1);
});

test("a new code also drops the requests someone sent", async () => {
  const [sunny, other] = [await fan("Sunny", true), await fan("Other", true)];
  await act(sunny.id, other.code, "add");
  await change(sunny.id, { newCode: true });
  assert.deepEqual((await list(other.id)).asks, []);
});

test("a nickname the owner hides goes from block lists too", async () => {
  const [sunny, other] = [await fan("Sunny", true), await fan("Other", true)];
  await act(other.id, sunny.code, "block");
  db.prepare("INSERT INTO hidden_fans (user_id) VALUES (?)").run(sunny.id);
  assert.equal((await list(other.id)).blocked[0].nickname, null);
});

test("a card never holds the name or email from Google", async () => {
  const sunny = await fan("Sunny", true);
  assert.doesNotMatch(await (await look(null, sunny.code)).text(), /Real Name|@example/);
});

test("anyone can write to the owner, only from our own pages, and only the owner reads it", async () => {
  as(null);
  assert.equal((await contact.POST(post({ text: "x".repeat(MOST.bytes) }))).status, 413);
  const good = { kind: "photo", card: "", text: "This photo is mine, please remove it.", email: "me@example.com" };
  assert.equal((await contact.POST(post(good, { origin: "https://elsewhere.test" }))).status, 403);
  assert.equal((await contact.POST(post(good, {}))).status, 403);
  assert.equal((await contact.POST(post({ ...good, text: "short" }))).status, 422);
  assert.equal((await contact.POST(post({ ...good, email: "a@b.c?bcc=x@y.z" }))).status, 422);
  assert.equal((await contact.POST(post({ ...good, website: "x" }))).status, 200);
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM messages").get()!.n, 0, "a program that fills in the hidden box is not saved");
  assert.equal((await contact.POST(post(good))).status, 200);

  assert.equal((await messages.GET(new Request(SITE))).status, 401);
  assert.equal((await messages.POST(post({ id: "x", remove: true }, { "x-admin-key": "wrong" }))).status, 401);
  const key = { "x-admin-key": "key" };
  const read = async (r: Response) => ((await r.json()) as { messages: { id: string; done: boolean; text: string }[] }).messages;
  const [first] = await read(await messages.GET(new Request(SITE, { headers: key })));
  assert.equal(first.text, good.text);
  assert.equal((await read(await messages.POST(post({ id: first.id, done: true }, key))))[0].done, true);
  assert.deepEqual(await read(await messages.POST(post({ id: first.id, remove: true }, key))), []);

  for (let i = 0; i < MOST.aDay; i++) assert.equal((await contact.POST(post(good))).status, 200);
  assert.equal((await contact.POST(post(good))).status, 429, "a flood stops");
});

test("a contributor looks after many groups, each with the owner's yes, and a group can have several people", async () => {
  const [ann, bo] = [await fan("Ann", false), await fan("Bo", false)];
  const send = async (who: string, method: "POST" | "PUT", body: object) => {
    as(who);
    const answer = await apply[method](post(body));
    return { status: answer.status, adoptions: ((await answer.json()) as { adoptions: Adoptions }).adoptions };
  };
  const owner = async (body: object) => assert.equal((await applications.POST(post(body, { "x-admin-key": "key" }))).status, 200);
  const everyone = async () => (await (await keepers.GET()).json()) as Keepers;
  const form = { role: "contributor", helps: ["photos"], languages: ["en"], why: "I love these groups and have time to write about them every week.", adult: true };

  assert.equal((await send(ann.id, "PUT", { wish: { groups: ["bts"], credit: true } })).status, 403, "not on the team yet");
  assert.equal((await send(ann.id, "POST", { ...form, wish: { groups: ["bts", "nobody"], credit: true } })).status, 400);
  assert.deepEqual((await send(ann.id, "POST", { ...form, wish: { groups: ["izna", "bts"], credit: true } })).adoptions.list.map((a) => a.yes), [false, false]);
  await owner({ id: ann.id, group: "bts", yes: true });
  assert.deepEqual(await everyone(), {}, "nobody gets a group before they are on the team");
  await owner({ id: ann.id, role: "contributor" });
  assert.deepEqual(await everyone(), {}, "with two groups the owner says yes to each");
  await owner({ id: ann.id, group: "bts", yes: true });
  await owner({ id: ann.id, group: "izna", yes: true });

  await send(bo.id, "POST", { ...form, wish: { groups: ["bts"], credit: false } });
  await owner({ id: bo.id, role: "contributor" });
  assert.deepEqual(await everyone(), { bts: (await everyone()).bts, izna: [{ nickname: "Ann", animal: "cat", badge: "bronze" }] });
  assert.equal((await everyone()).bts.length, 2);
  assert.ok((await everyone()).bts.includes(null), "Bo did not want to be named");

  // Asking for one more keeps the yes for the others. Leaving one out gives it back.
  const more = await send(ann.id, "PUT", { wish: { groups: ["bts", "ive"], credit: true } });
  assert.deepEqual(more.adoptions.list.map((a) => [a.group, a.yes]).sort(), [["bts", true], ["ive", false]]);
  await owner({ id: ann.id, group: "bts", yes: false });
  assert.equal((await everyone()).bts.length, 1);
});

test("the badge on a card and a group page follows the accepted work, and says nothing about the account", async () => {
  const [cara, plain] = [await fan("Cara", true), await fan("Plain", true)];
  const seen = async (code: string) => (await (await look(null, code)).json()) as { badge: string | null };
  assert.equal((await seen(plain.code)).badge, null);
  db.exec(`INSERT INTO helpers (user_id, role) VALUES ('${cara.id}', 'contributor'); INSERT INTO keepers (user_id, group_id, credit, yes) VALUES ('${cara.id}', 'twice', 1, 1), ('${cara.id}', 'ive', 1, 0)`);
  assert.equal((await seen(cara.code)).badge, "bronze");
  // Two stars for TWICE. IVE is not theirs yet, so its two stars wait.
  db.exec(`INSERT INTO page_credits VALUES ('${cara.id}', 'twice', 'story', 'en'), ('${cara.id}', 'ive', 'story', 'en')`);
  assert.equal((await seen(cara.code)).badge, "bronze");
  db.exec(`UPDATE keepers SET yes = 1 WHERE user_id = '${cara.id}'`);
  assert.equal((await seen(cara.code)).badge, "silver");
  const page = await (await keepers.GET()).text();
  assert.match(page, /"badge":"silver"/);
  assert.doesNotMatch(page + JSON.stringify(await seen(cara.code)), /fan-\d|example\.com|Real Name/);
  db.exec(`DELETE FROM helpers WHERE user_id = '${cara.id}'`);
  assert.equal((await seen(cara.code)).badge, null, "it goes when they leave the team");
});

test("the address of a photo that stays the same leads to the photo that is up, and only to known spaces", async () => {
  db.exec("INSERT INTO photos (slot, version, bytes) VALUES ('member-twice-sana', 'v1', 10), ('secret', 'v2', 10)");
  const ask = (slot: string, file = "latest-1200.webp") => photo.GET(new Request(SITE), { params: Promise.resolve({ slot, file }) });
  const answer = await ask("member-twice-sana");
  assert.equal(answer.status, 302);
  assert.equal(answer.headers.get("location"), "/photos/member-twice-sana/v1-1200.webp");
  for (const slot of ["secret", "member-twice-mina"]) assert.equal((await ask(slot)).status, 404, slot);
});
