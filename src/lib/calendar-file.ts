import { memberHref, memberId, type Born, type Group, type Member } from "./data";

// Birthdays for the fan's own calendar: an all-day event that comes back every year.
// Everything here runs in the browser, so nothing about the choice is sent to us.

export type Birthday = { group: Group; member: Member; born: Born; /** The next one. */ date: Date };
type Words = { title: (b: Birthday) => string; /** Turns "/groups/..." into the full address. */ link: (path: string) => string };

const YEARLY = "RRULE:FREQ=YEARLY";
const two = (n: number) => String(n).padStart(2, "0");
const plain = (d: Date) => `${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}`;
const dayAfter = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);

const escape = (text: string) => text.replace(/[\\;,]/g, "\\$&").replace(/\n/g, "\\n");

/** Calendar files allow 75 bytes a line. Longer ones go on in the next line, after a space. */
function fold(line: string) {
  const size = (s: string) => new TextEncoder().encode(s).length;
  let out = "";
  let used = 0;
  for (const letter of line) {
    if (used + size(letter) > 75) { out += "\r\n "; used = 1; }
    out += letter;
    used += size(letter);
  }
  return out;
}

/** One file with every birthday, for Apple Calendar, Outlook and others. It rings at 9 in the morning on the day. */
export function calendarFile(birthdays: Birthday[], { title, link }: Words, now = new Date()) {
  const stamp = now.toISOString().replace(/[-:]|\.\d+/g, "");
  const events = birthdays.flatMap((b) => [
    "BEGIN:VEVENT",
    `UID:${memberId(b.group, b.member).replace("/", "-")}-birthday@mychouchou.pages.dev`, // Always the same, so adding twice does not make two.
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${plain(b.date)}`,
    `DTEND;VALUE=DATE:${plain(dayAfter(b.date))}`,
    YEARLY,
    `SUMMARY:${escape(title(b))}`,
    `URL:${link(memberHref(b.group, b.member))}`,
    "TRANSP:TRANSPARENT",
    "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${escape(title(b))}`, "TRIGGER:PT9H", "END:VALARM",
    "END:VEVENT",
  ]);
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Chouchou//Birthdays//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", ...events, "END:VCALENDAR"].map((line) => `${fold(line)}\r\n`).join("");
}

/** Opens Google Calendar with one birthday filled in. Google takes only one at a time. */
export const googleLink = (b: Birthday, { title, link }: Words) =>
  `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: "TEMPLATE", text: title(b), dates: `${plain(b.date)}/${plain(dayAfter(b.date))}`, recur: YEARLY, details: link(memberHref(b.group, b.member)) })}`;
