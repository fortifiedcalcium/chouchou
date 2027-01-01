// Groups, members, facts and words: nothing missing, nothing that contradicts itself, the same in every language.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { signOf } from "@/lib/birth-rules";
import { everyone, groups, memberId, photoSlots } from "@/lib/data";
import { factsAboutGroup, factsAboutMember } from "@/lib/facts";
import { findable, memberLabels, sitemap } from "@/lib/seo";
import { socials } from "@/lib/social";
import { LANGS, OTHERS } from "@/lib/i18n/lang";
import { everyoneIn, groupsIn, hangulNames, valueIn } from "@/lib/i18n/names";
import { words } from "@/lib/i18n/words";

const twice = (list: string[]) => list.filter((x, i) => list.indexOf(x) !== i);
const HANGUL = /\p{Script=Hangul}/u;
const KANA_OR_KANJI = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;

test("addresses are simple and never used twice", () => {
  assert.deepEqual(twice(groups.map((g) => g.slug)), []);
  assert.deepEqual(twice(everyone.map(({ group, member }) => memberId(group, member))), []);
  assert.deepEqual(twice(photoSlots.map((s) => s.slot)), []);
  for (const slug of [...groups.map((g) => g.slug), ...everyone.map(({ member }) => member.slug)]) assert.match(slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
});

test("birthdays are real days", () => {
  for (const { group, member } of everyone) {
    if (!member.born) continue;
    const { year, month, day } = member.born;
    const date = new Date(Date.UTC(year, month - 1, day));
    assert.ok(date.getUTCMonth() === month - 1 && date.getUTCDate() === day && year > 1980 && year < 2020, `${memberId(group, member)}: ${year}-${month}-${day}`);
  }
});

test("zodiac signs fit the birthdays", () => {
  const signOn = (time: number) => signOf(new Date(time).toISOString().slice(0, 10));
  for (const { group, member } of everyone) {
    assert.equal(!member.zodiac, !member.born, `${memberId(group, member)}: a sign needs its birthday`);
    if (!member.born || !member.zodiac) continue;
    const day = Date.UTC(member.born.year, member.born.month - 1, member.born.day);
    const possible = [-1, 0, 1].map((by) => signOn(day + by * 86_400_000));
    assert.ok(possible.includes(member.zodiac), `${memberId(group, member)} says ${member.zodiac}, expected ${possible[1]}`);
  }
});

test("each group says how many members it has", () => {
  const count = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen"];
  for (const g of groups) assert.ok(g.about.startsWith(`${count[g.members.length]} members`), `${g.slug}: "${g.about}" but ${g.members.length} are listed`);
  const said = { ko: "명", ja: "人", fil: " member", id: " member", es: " integrantes", fr: " membres" };
  for (const lang of OTHERS) for (const g of groupsIn(lang)) assert.ok(g.about.includes(`${g.members.length}${said[lang]}`), `${g.slug} in ${lang}: ${g.about}`);
});

test("every fact has its source", () => {
  for (const g of groups) assert.match(g.source ?? "", /^https:\/\//, g.slug);
  for (const { group, member } of everyone) assert.match(factsAboutMember("en", group, member)?.source ?? "", /^https:\/\//, memberId(group, member));
});

const numbers = (text: string) => [...text.replace(/(?<=\d)[.,\u00a0](?=\d{3}(?!\d))/g, "").matchAll(/\d+/g)].map(String).sort().join();
const titles = (text: string) => [...text.matchAll(/[“«]\u00a0?([^”»]+?)\u00a0?[”»]/g)].map((m) => m[1].replaceAll("\u00a0", " ")).sort().join("|");

test("facts are there line for line in every language", () => {
  const compare = (name: string, of: (lang: (typeof LANGS)[number]) => string[]) => {
    const [en, ko, ja] = LANGS.map(of);
    assert.ok(en.length > 0, `${name} has no facts`);
    for (const lang of OTHERS) assert.equal(of(lang).length, en.length, `${name}: "${lang}" has ${of(lang).length} facts, English ${en.length}`);
    // These use the same letters as English, so a forgotten line shows as the same line. Numbers and titles never change.
    for (const lang of ["fil", "id", "es", "fr"] as const) of(lang).forEach((line, i) => {
      assert.notEqual(line, en[i], `${name} in ${lang}`);
      assert.equal(numbers(line), numbers(en[i]), `${name} in ${lang}: ${line}`);
      assert.equal(titles(line), titles(en[i]), `${name} in ${lang}: ${line}`);
    });
    ko.forEach((line) => assert.match(line, HANGUL, name));
    ja.forEach((line) => assert.match(line, KANA_OR_KANJI, name));
  };
  for (const g of groups) compare(g.slug, (lang) => factsAboutGroup(lang, g));
  for (const { group, member } of everyone) compare(memberId(group, member), (lang) => factsAboutMember(lang, group, member)?.facts ?? []);
});

// Nobody has published these names in Korean or Japanese yet, and spellings are never guessed.
const NO_SPELLING = new Set(["xonara", "bini"]);
test("names and details are translated", () => {
  const ko = everyoneIn("ko");
  const ja = everyoneIn("ja");
  everyone.forEach(({ group, member }, i) => {
    const id = memberId(group, member);
    assert.ok(hangulNames[id] || HANGUL.test(ko[i].member.name) || /^[\x20-\x7e]+$/.test(ko[i].member.name), id);
    for (const [there, letters] of [[ko[i].member, HANGUL], [ja[i].member, KANA_OR_KANJI]] as const) {
      for (const text of [NO_SPELLING.has(group.slug) ? undefined : there.birthName, there.zodiac, there.country, ...there.positions]) if (text) assert.match(text, letters, `${id}: "${text}" is not translated`);
    }
  });
});

test("every word is translated", () => {
  const walk = (en: unknown, other: unknown, path: string) => {
    if (typeof en === "string") assert.ok(typeof other === "string" && other.trim() !== "", `${path} is empty`);
    else if (Array.isArray(en)) { assert.equal((other as unknown[]).length, en.length, path); en.forEach((x, i) => walk(x, (other as unknown[])[i], `${path}[${i}]`)); }
    else if (typeof en === "object" && en) for (const key of Object.keys(en)) walk((en as Record<string, unknown>)[key], (other as Record<string, unknown>)[key], `${path}.${key}`);
    else assert.equal(typeof other, typeof en, path);
  };
  for (const lang of OTHERS) walk(words.en, words[lang], lang);
});

test("the words suit groups from anywhere", () => {
  for (const [key, value] of Object.entries(words.en)) assert.doesNotMatch(String(value), /\b(bias|biases|idols?|k-?pop)\b/i, key);
});

test("social accounts belong to members on the site, one account for one member", () => {
  const ids = new Set(everyone.map(({ group, member }) => memberId(group, member)));
  for (const [id, { instagram, tiktok }] of Object.entries(socials)) {
    assert.ok(ids.has(id), `${id} is not a member`);
    for (const name of [instagram, tiktok]) if (name) assert.match(name, /^[a-zA-Z0-9_.]{2,30}$/, id);
  }
  const names = Object.values(socials).flatMap((s) => s.instagram ?? []);
  assert.equal(new Set(names).size, names.length);
});

test("a group's country has a flag and a name in every language", () => {
  const code = readFileSync("src/components/group-from.tsx", "utf8");
  for (const country of new Set(groups.map((g) => g.country))) {
    const flag = new RegExp(`"?${country}"?: "(\\w+)"`).exec(code)?.[1];
    assert.ok(flag && existsSync(`public/flags/${flag}.svg`), country);
    for (const lang of ["ko", "ja", "id", "es"] as const) assert.notEqual(valueIn(lang, country as string), country, `${country} in ${lang}`);
  }
});

test("labels for search engines say only what is known, and the sitemap lists pages and photos in every language", () => {
  for (const { group, member } of everyone) {
    const [person] = memberLabels("en", words.en, group, member)["@graph"] as { name: string; birthDate?: string; sameAs?: string[] }[];
    assert.equal(person.name, member.name);
    if (member.born) assert.match(person.birthDate!, /^\d{4}-\d\d-\d\d$/); else assert.ok(!("birthDate" in person), member.name);
  }
  const map = sitemap(LANGS, new Map([["member-twice-sana", "v1"]]));
  assert.equal(map.match(/<url>/g)?.length, findable.length * LANGS.length);
  assert.match(map, /twice\/sana<\/loc><image:image><image:loc>https:\/\/mychouchou\.pages\.dev\/photos\/member-twice-sana\/v1-1200\.webp</);
  assert.match(map, /<loc>https:\/\/mychouchou\.pages\.dev\/ko<\/loc>/);
  assert.doesNotMatch(map, /\/(admin|team|account|fan|search)</);
});
