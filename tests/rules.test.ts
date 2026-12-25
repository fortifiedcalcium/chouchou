// The rules that protect fans, votes and the owner's uploads.
import assert from "node:assert/strict";
import { test } from "node:test";
import { refuse } from "@/lib/admin";
import { cheersFor, isBirthdaySomewhere } from "@/lib/cheer-rules";
import { cleanApplication } from "@/lib/apply-rules";
import { compare, readChange, writeChange } from "@/lib/changes";
import { cleanIdea, isSlot } from "@/lib/team-rules";
import { cleanStyle, isCode, PLAIN } from "@/lib/fan-rules";
import { pictureType, publicAddress } from "@/lib/fetch-picture";
import { slotFromName } from "@/lib/match-photo";
import { checkNickname } from "@/lib/nickname";
import { cleanSpot, isWebp, spotOf, START } from "@/lib/photo-rules";
import { groups, photoSlotsOf } from "@/lib/data";
import { cleanChange, cleanSaved, NOTHING } from "@/lib/saved-rules";

const problem = (name: unknown) => { const r = checkNickname(name); return "problem" in r ? r.problem : null; };

test("nicknames: friendly ones pass", () => {
  for (const name of ["Mina", "Starry Fan", "별빛", "ひかり", "Rosé fan", "luna♡", "Momo 22", "Cassandra", "Grapefruit"]) assert.equal(problem(name), null, name);
  assert.deepEqual(checkNickname("  Star   Fan "), { nickname: "Star Fan" });
});

test("nicknames: unsafe ones are refused", () => {
  assert.equal(problem("a"), "length");
  assert.equal(problem("x".repeat(17)), "length");
  assert.equal(problem(null), "length");
  for (const name of ["me@mail", "a.b.com", "1234", "a_b"]) assert.equal(problem(name), "letters", name);
  for (const name of ["my insta mina", "카톡 mina", "call 0917555"]) assert.equal(problem(name), "contact", name);
  for (const name of ["Chouchou team", "0fficial", "fuuuck", "sh1t"]) assert.equal(problem(name), "other", name);
});

test("saved choices keep only what the site knows", () => {
  assert.deepEqual(cleanSaved(null), NOTHING);
  assert.deepEqual(cleanSaved({ follows: ["bts", "bts", "nobody", 5], stickers: ["bts/v", "bts"], reminders: "no", votes: { bts: "bts/v", twice: "bts/v", nobody: "x" } }), { follows: ["bts"], stickers: ["bts/v"], reminders: [], votes: { bts: "bts/v" } });
});

test("a vote must be for a member of that group", () => {
  assert.deepEqual(cleanChange({ group: "bts", vote: "bts/v" }), { group: "bts", vote: "bts/v" });
  assert.deepEqual(cleanChange({ group: "bts", vote: null }), { group: "bts", vote: null });
  for (const bad of [null, {}, { group: "bts", vote: "twice/momo" }, { group: "nobody", vote: null }, { list: "votes", item: "bts/v", on: true }, { list: "stickers", item: "bts/v" }]) assert.equal(cleanChange(bad), null, JSON.stringify(bad));
});

test("birthday cheers open only around the day", () => {
  const born = { year: 1995, month: 12, day: 30 };
  assert.ok(isBirthdaySomewhere(born, Date.UTC(2026, 11, 30, 12)));
  assert.ok(isBirthdaySomewhere(born, Date.UTC(2026, 11, 29, 10, 30)), "already the 30th in the far east");
  assert.ok(isBirthdaySomewhere(born, Date.UTC(2026, 11, 31, 11)), "still the 30th in the far west");
  assert.ok(!isBirthdaySomewhere(born, Date.UTC(2026, 11, 28, 12)));
  assert.ok(!cheersFor(born, Date.UTC(2026, 5, 1)).includes("birthday"));
});

test("fan card codes", () => {
  assert.ok(isCode("abc123def456"));
  for (const bad of ["ABC123DEF456", "abc", "abc123def45'", null]) assert.ok(!isCode(bad));
});

test("the upload page opens only with the right key", async () => {
  const ask = async (key: string | null, set?: string) => (await refuse(new Request("https://x.example/", { headers: key === null ? {} : { "x-admin-key": key } }), { ADMIN_KEY: set } as unknown as CloudflareEnv))?.status ?? 200;
  assert.equal(await ask("right", "right"), 200);
  assert.equal(await ask("wrong", "right"), 401);
  assert.equal(await ask(null, "right"), 401);
  assert.equal(await ask("", ""), 503, "closed when no key is set");
  assert.equal(await ask("undefined"), 503);
});

test("only real WebP files are stored", () => {
  const webp = new Uint8Array(20);
  webp.set(Buffer.from("RIFF"), 0); webp.set([12, 0, 0, 0], 4); webp.set(Buffer.from("WEBPVP8 "), 8);
  assert.ok(isWebp(webp));
  assert.ok(!isWebp(new Uint8Array([...webp, 0])), "extra bytes at the end");
  assert.ok(!isWebp(new Uint8Array([0xff, 0xd8, 0xff, ...new Array(30).fill(0)])));
  assert.equal(pictureType(new Uint8Array([0xff, 0xd8, 0xff])), "image/jpeg");
  assert.equal(pictureType(new Uint8Array(Buffer.from("<svg onload=x>"))), null);
});

test("a photo's place stays inside its frame", () => {
  assert.deepEqual(cleanSpot({ x: 33.333, y: 0, zoom: 150.4 }), { x: 33.3, y: 0, zoom: 150 });
  for (const bad of [null, {}, { x: -1, y: 0, zoom: 100 }, { x: 0, y: 101, zoom: 100 }, { x: 0, y: 0, zoom: 99 }, { x: 0, y: 0, zoom: 301 }, { x: "0", y: 0, zoom: 100 }, { x: NaN, y: 0, zoom: 100 }]) assert.equal(cleanSpot(bad), null, JSON.stringify(bad));
  assert.deepEqual(spotOf({ place: "12.5 40", zoom: 200 }), { x: 12.5, y: 40, zoom: 200 });
  assert.deepEqual(spotOf({ place: "oops", zoom: 100 }), START);
});

test("pasted links may only lead to public websites", () => {
  assert.equal(publicAddress("https://example.com/a.jpg").href, "https://example.com/a.jpg");
  for (const bad of ["http://example.com", "https://localhost/a", "https://127.0.0.1/a", "https://2130706433/a", "https://0x7f.1/a", "https://[::1]/a", "https://169.254.169.254/", "https://nas.local/a", "https://example.com:8080/", "https://a:b@example.com/", "file:///etc/passwd", "hello"]) assert.throws(() => publicAddress(bad), Error, bad);
  assert.throws(() => publicAddress("http://10.0.0.1/", new URL("https://example.com/")), "a redirect is checked too");
});

test("file names find the right photo space, and never guess", () => {
  const find = (group: string, file: string) => slotFromName(file, photoSlotsOf(groups.find((g) => g.slug === group)!));
  assert.equal(find("blackpink", "IMG_Jisoo-02.jpg"), "member-blackpink-jisoo");
  assert.equal(find("blackpink", "Rosé.png"), "member-blackpink-rose");
  assert.equal(find("bts", "jungkook 1.webp"), "member-bts-jung-kook");
  assert.equal(find("stray-kids", "BangChan.jpg"), "member-stray-kids-bang-chan");
  assert.equal(find("stray-kids", "I.N.jpg"), "member-stray-kids-in");
  for (const [group, file] of [["stray-kids", "in the rain.jpg"], ["bts", "V.jpg"], ["izna", "email.jpg"], ["blackpink", "jisoo and lisa.jpg"], ["bts", "IMG_0001.jpg"]]) assert.equal(find(group, file), undefined, file);
});

test("a fan's style comes only from our lists", () => {
  const style = { color: "mint", wears: "crown", says: "music", favorite: "bts/v" };
  assert.deepEqual(cleanStyle({ ...style, email: "x" }), style);
  assert.deepEqual(cleanStyle(PLAIN), PLAIN);
  for (const bad of [{ color: "#fff" }, { wears: "hat" }, { says: "write to me" }, { favorite: "bts/nobody" }, { favorite: undefined }]) assert.equal(cleanStyle({ ...style, ...bad }), null, JSON.stringify(bad));
});

test("applications need a role, a language and a reason", () => {
  const ok = { role: "contributor", helps: ["facts"], languages: ["en"], why: "I love finding facts." };
  assert.deepEqual(cleanApplication({ ...ok, mark: "yes" }), ok);
  assert.deepEqual(cleanApplication({ ...ok, role: "moderator" }), { ...ok, role: "moderator", helps: [] });
  for (const bad of [{ role: "owner" }, { helps: [] }, { helps: ["money"] }, { languages: [] }, { why: "hi" }, { why: "a".repeat(501) }]) assert.equal(cleanApplication({ ...ok, ...bad }), null, JSON.stringify(bad));
});

test("what contributors send is about something on the site, and a new fact has a link", () => {
  const ok = { kind: "fact", about: "bts/v", text: "He was born in Daegu.", source: "https://example.com/v" };
  assert.deepEqual(cleanIdea({ ...ok, state: "used" }), ok);
  assert.deepEqual(cleanIdea({ ...ok, kind: "mistake", about: "site", source: "" }), { ...ok, kind: "mistake", about: "site", source: "" });
  for (const bad of [{ kind: "photo" }, { about: "bts/nobody" }, { about: "" }, { text: "short" }, { text: "a".repeat(1001) }, { source: "" }, { source: "javascript:alert(1)" }, { source: "http://example.com" }]) assert.equal(cleanIdea({ ...ok, ...bad }), null, JSON.stringify(bad));
  assert.ok(isSlot("member-bts-v") && isSlot("cover-bts") && !isSlot("waiting") && !isSlot("../x"));
});

test("a change is read back as it was written, and shows only the words that differ", () => {
  for (const change of [
    { en: "Birthday", page: "English", old: "May 1, 2000", now: "May 2, 2000" },
    { en: "MBTI", page: "日本語", old: "", now: "ISTJ" },
    { en: "Fact", page: "한국어", old: "A wrong fact.", now: "" },
  ]) assert.deepEqual(readChange(writeChange(change)), change);
  assert.equal(readChange("He was born in Daegu."), null);
  const show = (a: string, b: string) => compare(a, b).map((p) => ({ same: "", old: "-", new: "+" })[p.kind] + p.text).join("|");
  assert.equal(show("Born in Seoul in 2000", "Born in Busan in 2000"), "Born in |-Seoul|+Busan| in 2000");
  assert.equal(show("She likes red tea a lot", "She likes green apples a lot"), "She likes |-red tea|+green apples| a lot");
  assert.equal(show("ソウル出身です", "釜山出身です"), "-ソウル|+釜山|出身です");
  assert.equal(show("ISTJ", "ENFP"), "-ISTJ|+ENFP");
  assert.equal(show("Gone", ""), "-Gone");
  assert.equal(show("", "New"), "+New");
});
