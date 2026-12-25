// Groups, members, facts and words: nothing missing, nothing that contradicts itself, the same in every language.
import assert from "node:assert/strict";
import { test } from "node:test";
import { everyone, groups, memberId, photoSlots } from "@/lib/data";
import { factsAboutGroup, factsAboutMember } from "@/lib/facts";
import { LANGS } from "@/lib/i18n/lang";
import { everyoneIn, groupsIn, hangulNames } from "@/lib/i18n/names";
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
    const { year, month, day } = member.born;
    const date = new Date(Date.UTC(year, month - 1, day));
    assert.ok(date.getUTCMonth() === month - 1 && date.getUTCDate() === day && year > 1980 && year < 2020, `${memberId(group, member)}: ${year}-${month}-${day}`);
  }
});

test("zodiac signs fit the birthdays", () => {
  // The last day of each sign. The change can fall a day earlier or later, depending on the year.
  const signs: [string, number, number][] = [["Capricorn", 1, 19], ["Aquarius", 2, 18], ["Pisces", 3, 20], ["Aries", 4, 19], ["Taurus", 5, 20], ["Gemini", 6, 20], ["Cancer", 7, 22], ["Leo", 8, 22], ["Virgo", 9, 22], ["Libra", 10, 22], ["Scorpio", 11, 21], ["Sagittarius", 12, 21], ["Capricorn", 12, 31]];
  const signOn = (time: number) => {
    const d = new Date(time);
    return signs.find(([, m, last]) => d.getUTCMonth() + 1 < m || (d.getUTCMonth() + 1 === m && d.getUTCDate() <= last))![0];
  };
  for (const { group, member } of everyone) {
    const day = Date.UTC(member.born.year, member.born.month - 1, member.born.day);
    const possible = [-1, 0, 1].map((by) => signOn(day + by * 86_400_000));
    assert.ok(possible.includes(member.zodiac), `${memberId(group, member)} says ${member.zodiac}, expected ${possible[1]}`);
  }
});

test("each group says how many members it has", () => {
  const count = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen"];
  for (const g of groups) assert.ok(g.about.startsWith(`${count[g.members.length]} members`), `${g.slug}: "${g.about}" but ${g.members.length} are listed`);
  for (const lang of ["ko", "ja"] as const) for (const g of groupsIn(lang)) assert.ok(g.about.includes(`${g.members.length}${lang === "ko" ? "명" : "人"}`), `${g.slug} in ${lang}: ${g.about}`);
});

test("every fact has its source", () => {
  for (const g of groups) assert.match(g.source ?? "", /^https:\/\//, g.slug);
  for (const { group, member } of everyone) assert.match(factsAboutMember("en", group, member)?.source ?? "", /^https:\/\//, memberId(group, member));
});

test("facts are there line for line in every language", () => {
  const compare = (name: string, of: (lang: (typeof LANGS)[number]) => string[]) => {
    const [en, ko, ja] = LANGS.map(of);
    assert.ok(en.length > 0, `${name} has no facts`);
    assert.equal(ko.length, en.length, `${name}: Korean has ${ko.length} facts, English ${en.length}`);
    assert.equal(ja.length, en.length, `${name}: Japanese has ${ja.length} facts, English ${en.length}`);
    ko.forEach((line) => assert.match(line, HANGUL, name));
    ja.forEach((line) => assert.match(line, KANA_OR_KANJI, name));
  };
  for (const g of groups) compare(g.slug, (lang) => factsAboutGroup(lang, g));
  for (const { group, member } of everyone) compare(memberId(group, member), (lang) => factsAboutMember(lang, group, member)?.facts ?? []);
});

test("names and details are translated", () => {
  const ko = everyoneIn("ko");
  const ja = everyoneIn("ja");
  everyone.forEach(({ group, member }, i) => {
    const id = memberId(group, member);
    assert.ok(hangulNames[id] || HANGUL.test(ko[i].member.name) || /^[\x20-\x7e]+$/.test(ko[i].member.name), id);
    for (const [there, letters] of [[ko[i].member, HANGUL], [ja[i].member, KANA_OR_KANJI]] as const) {
      for (const text of [there.birthName, there.zodiac, there.country, ...there.positions]) assert.match(text, letters, `${id}: "${text}" is not translated`);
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
  for (const lang of ["ko", "ja"] as const) walk(words.en, words[lang], lang);
});

test("the words suit groups from anywhere", () => {
  for (const [key, value] of Object.entries(words.en)) assert.doesNotMatch(String(value), /\b(bias|biases|idols?|k-?pop)\b/i, key);
});
