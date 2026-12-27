// The automatic posts: the right people on the right day, never the same post twice, and nobody else can ask for them.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { test } from "node:test";
import { groups } from "@/lib/data";
import { greetingAt, greetingDay } from "@/lib/greeting-time";
import { isOurJob } from "@/lib/github-job";
import { fitsInstagram, planProblem } from "@/lib/post-rules";
import { groupInstagram } from "@/lib/social";
import { alreadyUp, birthdaysOn, captions, firstLine } from "../ad/birthday-words.mjs";
import { isUp } from "../ad/pubmat-words.mjs";

type Person = { name: string; group: string; id: string };

test("every member is greeted once a year, on their own day", () => {
  for (const year of [2027, 2028]) {
    const seen: string[] = [];
    for (let t = Date.UTC(year, 0, 1); t < Date.UTC(year + 1, 0, 1); t += 86_400_000) seen.push(...birthdaysOn(groups, new Date(t).toISOString().slice(0, 10)).map((p: Person) => p.id));
    assert.deepEqual(seen.sort(), groups.flatMap((g) => g.members.filter((m) => m.born).map((m) => `${g.slug}/${m.slug}`)).sort());
  }
  assert.deepEqual(birthdaysOn(groups, "2026-12-29").map((p: Person) => p.id), ["twice/sana"]);
});

test("greetings go up at 11 at night in the Philippines, the night before", () => {
  assert.equal(new Date(greetingAt("2026-12-29")).toLocaleString("en-GB", { timeZone: "Asia/Manila" }), "28/12/2026, 23:00:00");
  for (const start of ["2026-12-28T14:17Z", "2026-12-28T15:00Z", "2026-12-28T16:41Z", "2026-12-29T03:00Z"]) assert.equal(greetingDay(Date.parse(start)), "2026-12-29", start);
  assert.ok(greetingAt("2026-12-29") - Date.parse("2026-12-28T14:17Z") < 3_600_000);
  for (let turn = 0; turn < 8; turn++) assert.doesNotMatch(Object.values(captions({ name: "Sana", group: "TWICE", id: "twice/sana" }, turn)).join(), /today|tomorrow/i);
});

test("a greeting that is already up is not posted again, and last year's does not count", () => {
  const [sana] = birthdaysOn(groups, "2026-12-29");
  const now = Date.parse("2026-12-29T03:41:00Z");
  const words = captions(sana, 0);
  assert.ok(words.facebook.startsWith(firstLine(sana)) && words.instagram.startsWith(firstLine(sana)));
  assert.ok(alreadyUp([{ message: words.facebook, created_time: "2026-12-29T00:11:00+0000" }], sana, now));
  assert.ok(alreadyUp([{ caption: words.instagram, timestamp: "2026-12-29T00:11:00+0000" }], sana, now));
  assert.ok(!alreadyUp([{ message: words.facebook, created_time: "2025-12-29T00:11:00+0000" }, { created_time: "2026-12-29T00:11:00+0000" }], sana, now));
});

test("a planned post that is up already is not posted again, but the same words can be used later", () => {
  const post = { caption: "New group!\n\nMeet  them ⭐", due_at: 1_800_000_000 };
  const at = (seconds: number) => new Date(seconds * 1000).toISOString();
  assert.ok(isUp([{ message: "New group!\n\nMeet them ⭐ ", created_time: at(post.due_at + 300) }], post));
  assert.ok(!isUp([{ message: post.caption, created_time: at(post.due_at - 86_400) }, { created_time: at(post.due_at + 5) }], post));
});

test("a plan needs a place, a caption and a time that makes sense", () => {
  const now = 1_800_000_000, good = { caption: "Hello", facebook: true, instagram: true, dueAt: now };
  assert.equal(planProblem(good, now), null);
  for (const bad of [{ facebook: false, instagram: false }, { caption: "  " }, { caption: "x".repeat(2201) }, { caption: "#a ".repeat(31) }, { dueAt: NaN }, { dueAt: now - 3600 }, { dueAt: now + 400 * 86_400 }]) assert.ok(planProblem({ ...good, ...bad }, now), JSON.stringify(bad));
  assert.deepEqual([[1440, 1800], [1080, 1080], [1800, 942], [1012, 1800], [1800, 600]].map(([w, h]) => fitsInstagram(w, h)), [true, true, true, false, false]);
});

test("only our own posting job on GitHub is let in", async () => {
  const rsa = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) };
  const [ours, other] = await Promise.all([0, 1].map(() => crypto.subtle.generateKey(rsa, true, ["sign", "verify"]) as Promise<CryptoKeyPair>));
  const keys = [{ ...(await crypto.subtle.exportKey("jwk", ours.publicKey)), kid: "k" }];
  const now = 1_800_000_000, site = "https://site.example";
  const good = { iss: "https://token.actions.githubusercontent.com", aud: site, repository_id: "1511054029", ref: "refs/heads/main", workflow_ref: "fortifiedcalcium/chouchou/.github/workflows/posts.yml@refs/heads/main", event_name: "schedule", nbf: now - 5, exp: now + 300 };
  const part = (data: object) => Buffer.from(JSON.stringify(data)).toString("base64url");
  const check = async (change: object = {}, key = ours, head: object = { alg: "RS256", kid: "k" }) => {
    const text = `${part(head)}.${part({ ...good, ...change })}`;
    return isOurJob(`${text}.${Buffer.from(await crypto.subtle.sign(rsa, key.privateKey, Buffer.from(text))).toString("base64url")}`, keys, site, now);
  };
  assert.equal(await check(), true);
  for (const bad of [{ iss: "https://example.com" }, { aud: "https://other.example" }, { repository_id: "1" }, { ref: "refs/heads/x" }, { workflow_ref: "fortifiedcalcium/chouchou/.github/workflows/other.yml@refs/heads/main" }, { event_name: "pull_request" }, { exp: now - 1 }, { nbf: now + 600 }, { exp: undefined }]) assert.equal(await check(bad), false, JSON.stringify(bad));
  assert.equal(await check({}, other), false, "signed by someone else");
  assert.equal(await check({}, ours, { alg: "none", kid: "k" }), false);
  assert.equal(await isOurJob("a.b.c", keys, site, now), false);
});

test("the birthday job never waits longer than it may run", () => {
  const job = readFileSync(".github/workflows/birthdays.yml", "utf8");
  const [, minute, hour] = /cron: "(\d+),\S* (\d+)-/.exec(job)!;
  const start = Date.parse(`2026-12-28T${hour}:${minute.padStart(2, "0")}Z`);
  assert.equal(greetingDay(start), "2026-12-29");
  assert.ok((greetingAt("2026-12-29") - start) / 60_000 + 20 < Number(/timeout-minutes: (\d+)/.exec(job)![1]));
});

test("birthday captions on Instagram tag the member and the group", () => {
  for (const g of groups) assert.match(groupInstagram[g.slug] ?? "", /^[a-z0-9._]+$/, g.slug);
  assert.match(captions({ name: "Sana", group: "TWICE", id: "twice/sana" }, 0).instagram, /\n@m\.by__sana @twicetagram\n/);
  assert.match(captions({ name: "Mai", group: "IZNA", id: "izna/mai" }, 0).instagram, /\n@izna_offcl\n/);
});
