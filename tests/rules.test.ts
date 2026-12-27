// The rules that protect fans, votes and the owner's uploads.
import { cleanAccount, edited, editedFacts, FACT, LOCKED, withEdit, type FactEdit } from "@/lib/fact-edits";
import { pageItems } from "@/lib/page-details";
import { en } from "@/lib/i18n/words/en";
import { sendMail, type Socket } from "@/lib/mail";
import { welcomeEmail } from "@/lib/welcome";
import { cleanMessage } from "@/lib/chat-rules";
import { albumSlot, cleanPage, isAlbumSlot, newPhotos, pageProblem, withoutPhotos } from "@/lib/page-rules";
import { plainText, readBlocks, writeBlocks } from "@/lib/rich-text";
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
import { badgeFor, creditsFor, reached, starsOf, type Credit } from "@/lib/milestone-rules";
import type { PageContent } from "@/lib/page-rules";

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

test("a written page is checked, and only its own photo spaces can change", () => {
  const id = "0f8fad5b-d9cb-469f-a165-70867728950e";
  const album = { id: "ab12cd34", title: " Love  Yourself ", kind: "album", year: "2018", text: { ko: "앨범" }, photo: id };
  const ok = { text: { en: "Hello", ja: "  " }, source: "https://example.com/", albums: [album] };
  const page = cleanPage({ ...ok, extra: 1 })!;
  assert.deepEqual(page, { text: { en: "Hello" }, source: "https://example.com/", albums: [{ ...album, title: "Love Yourself" }] });
  assert.deepEqual(newPhotos("bts/v", page), [{ slot: "album-bts-v-ab12cd34", id }]);
  assert.equal(JSON.stringify(withoutPhotos(page)).includes(id), false);
  assert.ok(isAlbumSlot(albumSlot("bts/v", "ab12cd34")) && !isAlbumSlot("waiting") && !isAlbumSlot("album-../x-ab12cd34"));
  for (const bad of [{ text: null }, { text: { en: "a".repeat(3001) } }, { source: "javascript:alert(1)" }, { photo: "../x" }, { albums: [album, album] }, ...[{ id: "../../x" }, { kind: "x" }, { year: "20" }, { title: 1 }, { photo: "x" }, { text: "x" }].map((x) => ({ albums: [{ ...album, ...x }] })), { albums: [null] }]) assert.equal(cleanPage({ ...ok, ...bad }), null, JSON.stringify(bad));
  assert.equal(pageProblem(page, "contributor", "I took it myself"), null);
  assert.equal(pageProblem(page, "contributor"), "note");
  assert.equal(pageProblem({ ...page, source: "" }, "contributor", "I took it myself"), "link");
  assert.equal(pageProblem({ ...page, source: "" }, "owner"), null);
  assert.equal(pageProblem({ text: {}, source: "", albums: [] }, "contributor"), "empty");
});

test("text from the editor reads back the same, and stays text", () => {
  const text = "## Debut\nThey **debuted** in 2013.\n- One\n- **Two** and three\n<b>not bold</b>";
  assert.equal(writeBlocks(readBlocks(text)), text);
  assert.equal(plainText(text), "Debut They debuted in 2013. One Two and three <b>not bold</b>");
  assert.equal(writeBlocks([{ kind: "text", runs: [{ text: " a", bold: false }, { text: " b ", bold: true }, { text: "c", bold: false }] }, { kind: "item", runs: [{ text: "  ", bold: false }] }]), "a **b** c");
});

test("team messages are short and never empty", () => {
  assert.equal(cleanMessage("  Hi\r\n\n\n\nall "), "Hi\n\nall");
  for (const bad of ["", "  ", 5, null, "a".repeat(501)]) assert.equal(cleanMessage(bad), null);
});

test("the welcome email reaches Gmail in the right order, and a refusal is noticed", async () => {
  const env = { GMAIL_ADDRESS: "site@gmail.com", GMAIL_APP_PASSWORD: "abcd efgh ijkl mnop" } as CloudflareEnv;
  const mail = { to: "new@example.com", ...welcomeEmail("contributor", "https://example.com", "Zoë <b>") };
  const fake = (signIn: string, said: string[]) => async (): Promise<Socket> => {
    let out!: ReadableStreamDefaultController<Uint8Array>;
    const answer = (text: string) => { for (const part of text.match(/[^]{1,7}/g)!) out.enqueue(new TextEncoder().encode(part)); };
    return {
      readable: new ReadableStream({ start(c) { out = c; answer("220 hello\r\n"); } }),
      writable: new WritableStream({ write(bytes) {
        const line = new TextDecoder().decode(bytes);
        said.push(line);
        const word = line.split(/[ \r]/)[0];
        answer(word === "EHLO" ? "250-hi\r\n250-SIZE 100\r\n250 ok\r\n" : word === "AUTH" ? signIn : word === "DATA" ? "354 go\r\n" : word === "QUIT" ? "221 bye\r\n" : "250 ok\r\n");
      } }),
      close: async () => {},
    };
  };
  const said: string[] = [];
  assert.equal(await sendMail(env, mail, fake("235 ok\r\n", said)), true);
  assert.deepEqual(said.map((l) => l.split(/[ \r]/)[0]), ["EHLO", "AUTH", "MAIL", "RCPT", "DATA", "From:", "QUIT"]);
  assert.equal(atob(said[1].split(" ")[2]), "\0site@gmail.com\0abcdefghijklmnop");
  const [head, body] = said[5].split("\r\n\r\n");
  assert.match(head, /^To: <new@example.com>$/m);
  // Both parts come out as they went in, and no line is too long or ends the email early.
  const edge = head.match(/boundary="(.+)"/)![1];
  const plain = (x: string) => new TextDecoder().decode(Uint8Array.from(x.replace(/=\r\n/g, "").replace(/\r\n/g, "\n").replace(/=([0-9A-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16))), (c) => c.charCodeAt(0)));
  const parts = said[5].slice(head.length).split(`--${edge}`).slice(1, 3).map((x) => plain(x.slice(x.indexOf("\r\n\r\n") + 4, -2)));
  assert.deepEqual(parts, [mail.text, mail.html]);
  assert.ok(body && said[5].split("\r\n").slice(0, -2).every((l) => l.length <= 80 && !l.startsWith(".")));
  assert.ok(mail.html.includes("Zoë &#60;b&#62;") && !mail.html.includes("<b>"));
  const quiet = console.error;
  console.error = () => {};
  const refused: string[] = [];
  assert.equal(await sendMail(env, mail, fake("535 no\r\n", refused)), false);
  assert.equal(refused.length, 2);
  console.error = quiet;
  // Nothing is sent without the settings, or to an address that could add lines of its own.
  assert.equal(await sendMail({} as CloudflareEnv, mail, fake("235 ok\r\n", [])), false);
  assert.equal(await sendMail(env, { ...mail, to: "a@b.c>\r\nBcc: <d@e.f" }, fake("235 ok\r\n", [])), false);
});

test("changed facts are laid over the written ones, in the right languages", () => {
  const e = (lang: FactEdit["lang"], old: string, now: string, en = "Personality type", about = "bts/v"): FactEdit => ({ about, en, lang, old, now });
  const mbti = (edits: FactEdit[], lang: FactEdit["lang"]) => edited(edits, "bts/v", "Personality type", lang, "INFP");
  // English counts for the same words elsewhere. Another language only for itself.
  assert.deepEqual([mbti([e("en", "INFP", "ENFP")], "ko"), mbti([e("ko", "INFP", "ENFP")], "en"), mbti([e("en", "OTHER", "ENFP")], "en")], ["ENFP", "INFP", "INFP"]);
  assert.equal(edited([e("en", "INFP", "ENFP", "Personality type", "bts/rm")], "bts/v", "Personality type", "en", "INFP"), "INFP");
  // Changes that go on from each other join, and one that goes back disappears.
  let list = withEdit([], e("en", "A", "B"));
  list = withEdit(list, e("en", "B", "C"));
  assert.deepEqual(list, [e("en", "A", "C")]);
  assert.deepEqual(withEdit(list, e("en", "C", "A")), []);
  // Not when another language goes on from it.
  const chain = withEdit(withEdit(withEdit([], e("en", "INFP", "B")), e("ko", "B", "K")), e("en", "B", "C"));
  assert.deepEqual([mbti(chain, "en"), mbti(chain, "ko")], ["C", "K"]);
  const facts = [e("en", "One.", "First.", FACT), e("en", "", "Three.", FACT), e("en", "Two.", "", FACT)];
  assert.deepEqual(editedFacts(facts, "bts/v", "en", ["One.", "Two."]), ["First.", "Three."]);
  assert.deepEqual(editedFacts(facts, "bts/v", "ko", ["하나"]), ["하나"]);
  assert.deepEqual([cleanAccount("Instagram", "https://www.instagram.com/thv/?hl=en"), cleanAccount("TikTok", "@a.b_c"), cleanAccount("Instagram", "https://evil.example/x"), cleanAccount("Instagram", "a b")], ["@thv", "@a.b_c", null, null]);
  // Every part with a pencil has a name of its own, and the locked ones exist.
  const names = pageItems("en", en, "blackpink/jisoo", []).rows.map((r) => r.en);
  assert.equal(new Set(names).size, names.length);
  assert.ok(LOCKED.every((x) => names.includes(x)));
});

test("milestones count only new work, for the right group", () => {
  const album = (id: string): PageContent["albums"][number] => ({ id, title: "x", kind: "album", year: "", text: {} });
  const before = { text: { en: "Old", ko: "Same" }, source: "", albums: [album("0000000a")] };
  const after = { text: { en: "New", ko: "Same" }, source: "", albums: [album("0000000a"), album("0000000b")] };
  assert.deepEqual(creditsFor("bts", after, before), [{ about: "bts", kind: "story", item: "en" }, { about: "bts", kind: "album", item: "0000000b" }]);
  assert.equal(creditsFor("bts", after, null).length, 4);
  const story = (about: string, item = "en"): Credit => ({ about, kind: "story", item });
  assert.deepEqual(reached([{ about: "bts/v", kind: "help", item: "" }, story("twice")], "bts"), ["help"], "a fact counts too");
  assert.deepEqual(reached([story("bts"), story("twice", "ko")], "bts"), ["help", "story"]);
  assert.deepEqual(reached([story("bts"), story("bts/v", "ko")], "bts"), ["help", "story"], "two languages means the same story");
  assert.deepEqual(reached([story("bts"), story("bts", "ko")], "bts"), ["help", "story", "languages"]);
  assert.deepEqual(reached(["a", "b", "c", "d", "e"].map((item): Credit => ({ about: "bts/v", kind: "album", item })), "bts"), ["help", "album", "albums"]);
  const bts = groups.find((g) => g.slug === "bts")!;
  assert.deepEqual(reached(bts.members.map((m) => story(`bts/${m.slug}`)), "bts"), ["help", "story", "everyone"]);
});

test("a badge follows the stars of every group someone looks after", () => {
  const credits: Credit[] = [{ about: "bts", kind: "story", item: "en" }, { about: "izna", kind: "help", item: "" }, { about: "twice", kind: "help", item: "" }];
  assert.equal(starsOf(credits, ["bts", "izna"]), 3, "TWICE is not theirs");
  assert.deepEqual([0, 2, 3, 7, 8, 40].map(badgeFor), ["bronze", "bronze", "silver", "silver", "gold", "gold"]);
});
