// Birthdays, the calendar file and the group of the week.
import assert from "node:assert/strict";
import { test } from "node:test";
import { seasonScript } from "@/lib/season";
import { calendarFile, googleLink } from "@/lib/calendar-file";
import { readBirth, signOf } from "@/lib/birth-rules";
import { births } from "@/lib/births";
import { everyone, findGroup, memberId } from "@/lib/data";
import { daysBetween, firstOf, nextBirthdays } from "@/lib/dates";
import { LANGS } from "@/lib/i18n/lang";
import { everyoneIn } from "@/lib/i18n/names";
import { closeness } from "@/lib/match";
import { turnAt, turnScript } from "@/lib/week";

const said = { title: ({ member }: { member: { name: string } }) => `${member.name}; a, b`, link: (path: string) => `https://example.com${path}` };

test("the next birthday comes first, and today counts", () => {
  const today = new Date(2026, 11, 30);
  const people = nextBirthdays(everyone, today);
  assert.equal(people.length, everyone.filter(({ member }) => member.born).length);
  const [{ group, member }] = everyone;
  assert.deepEqual(nextBirthdays([{ group, member: { ...member, born: undefined } }], today), [], "no birthday known, so not on the calendar");
  assert.equal(memberId(people[0].group, people[0].member), "bts/v");
  assert.equal(daysBetween(today, people[0].date), 0);
  assert.ok(people.every((p, i) => i === 0 || p.date >= people[i - 1].date));
  assert.ok(people.every((p) => daysBetween(today, p.date) >= 0 && daysBetween(today, p.date) <= 366));
  assert.ok(firstOf(people).length >= 1);
});

test("the calendar file is correct in every language", () => {
  for (const lang of LANGS) {
    const people = nextBirthdays(everyoneIn(lang), new Date(2026, 11, 25));
    const file = calendarFile(people, said, new Date(Date.UTC(2026, 11, 25)));
    assert.ok(file.endsWith("END:VCALENDAR\r\n") && !/[^\r]\n/.test(file));
    const lines = file.split("\r\n");
    assert.ok(lines.every((line) => Buffer.byteLength(line) <= 75), "a line is too long");
    const count = (text: string) => lines.filter((l) => l === text).length;
    for (const line of ["BEGIN:VEVENT", "END:VEVENT", "RRULE:FREQ=YEARLY", "TRIGGER:PT9H"]) assert.equal(count(line), people.length, line);
    assert.equal(new Set(lines.filter((l) => l.startsWith("UID:"))).size, people.length);
    assert.ok(file.includes("\\; a\\, b"), "marks are escaped");
  }
});

test("a birthday on December 31 ends in the next year", () => {
  const [{ group, member }] = everyone;
  const b = { group, member, born: member.born!, date: new Date(2026, 11, 31) };
  assert.ok(calendarFile([b], said).includes("DTEND;VALUE=DATE:20270101"));
  assert.equal(new URL(googleLink(b, said)).searchParams.get("dates"), "20261231/20270101");
});

test("groups take turns, a week each", () => {
  const monday = Date.UTC(2026, 11, 21);
  const week = 7 * 86_400_000;
  assert.equal(turnAt(monday, 12), 1);
  assert.equal(turnAt(monday + week - 1, 12), 1);
  assert.equal(turnAt(monday + week, 12), 2);
  assert.equal(turnAt(monday - 1, 12), 0);
  assert.equal(new Set(Array.from({ length: 12 }, (_, i) => turnAt(monday + i * week, 12))).size, 12);
});

test("search ignores accents and capitals", () => {
  assert.equal(closeness([findGroup("blackpink")!.members[2].name], " rose"), 3);
  assert.equal(closeness(["Lisa", undefined], "rose"), 0);
  assert.deepEqual(["Jimin", "Jimin Kim", "Park Jimin", "Lisa"].map((n) => closeness([n, undefined], "jimin")), [3, 2, 1, 0]);
});

test("the page itself finds the same group of the week as the site's code", () => {
  for (let week = 0; week < 30; week++) {
    const now = Date.UTC(2026, 11, 26) + week * 7 * 86_400_000;
    const right = turnAt(now, 12);
    for (const built of [right, (right + 1) % 12]) {
      let shown = false;
      const document = { querySelector: () => ({ getAttribute: () => `${built}/12` }), documentElement: { setAttribute: () => { shown = true; } } };
      new Function("document", "Date", turnScript)(document, { now: () => now });
      assert.equal(shown, built === right);
    }
  }
});

test("a birthday from the site is a real, full date, and its sign follows", () => {
  for (const x of ["December 4, 2004", "2004-12-04", " december 4 2004 "]) assert.equal(readBirth(x), "2004-12-04", x);
  for (const x of ["December 4", "February 30, 2004", "2004-13-01", "Smarch 1, 2004", "May 1, 1890", "January 1, 2999", "", null, "2004-12-04; x"]) assert.equal(readBirth(x), null, String(x));
  assert.deepEqual(["2000-01-19", "2000-01-20", "2000-12-21", "2000-12-22", "2000-12-31"].map(signOf), ["Capricorn", "Aquarius", "Sagittarius", "Capricorn", "Capricorn"]);
  for (const [id, born] of Object.entries(births)) {
    const found = everyone.find(({ group, member }) => memberId(group, member) === id);
    assert.ok(found && readBirth(born) === born, id);
  }
});

test("the holiday decorations come and go on the right days", () => {
  const on = (year: number, month: number, day: number, hour = 12) => {
    let season = "";
    const clock = class extends Date { constructor() { super(year, month - 1, day, hour, 59); } };
    new Function("Date", "document", seasonScript)(clock, { documentElement: { setAttribute: (_: string, name: string) => { season = name; } } });
    return season;
  };
  assert.deepEqual([on(2026, 12, 27), on(2026, 12, 30, 23), on(2026, 12, 31, 0), on(2027, 1, 1), on(2027, 1, 6, 23)], ["christmas", "christmas", "new-year", "new-year", "new-year"]);
  assert.deepEqual([on(2026, 11, 30), on(2027, 1, 7, 0), on(2027, 12, 25)], ["", "", ""]);
});
