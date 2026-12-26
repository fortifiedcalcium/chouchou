// The automatic birthday posts: the right people on the right day, and never the same greeting twice.
import assert from "node:assert/strict";
import { test } from "node:test";
import { groups } from "@/lib/data";
import { alreadyUp, birthdaysOn, captions, firstLine } from "../ad/birthday-words.mjs";

type Person = { name: string; group: string; id: string };

test("every member is greeted once a year, on their own day", () => {
  for (const year of [2027, 2028]) {
    const seen: string[] = [];
    for (let t = Date.UTC(year, 0, 1); t < Date.UTC(year + 1, 0, 1); t += 86_400_000) seen.push(...birthdaysOn(groups, new Date(t).toISOString().slice(0, 10)).map((p: Person) => p.id));
    assert.deepEqual(seen.sort(), groups.flatMap((g) => g.members.map((m) => `${g.slug}/${m.slug}`)).sort());
  }
  assert.deepEqual(birthdaysOn(groups, "2026-12-29").map((p: Person) => p.id), ["twice/sana"]);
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
