// Whose birthday it is, and what the automatic posts say. Kept apart from the posting so the checks can read it.

import { instagramTags } from "../src/lib/social.ts";

/** Everyone born on this day. `day` is year-month-day. Someone born on February 29 has March 1 in other years, as on the site. */
export function birthdaysOn(groups, day) {
  const [year, month, date] = day.split("-").map(Number);
  const leap = new Date(Date.UTC(year, 1, 29)).getUTCMonth() === 1;
  return groups.flatMap((group) => group.members
    .filter(({ born }) => born && ((born.month === month && born.day === date) || (!leap && month === 3 && date === 1 && born.month === 2 && born.day === 29)))
    .map((member) => ({ group: group.name, name: member.name, id: `${group.slug}/${member.slug}` })));
}

// They take turns, so the posts do not all read the same. They go up the night before, so none says "today".
const lines = [
  "This day is all about them. Leave a birthday cheer on Chouchou!",
  "Send a birthday cheer on Chouchou and make the day extra special.",
  "Cake, stars and lots of cheers! Add yours on Chouchou.",
  "Who is celebrating with us? Leave your birthday cheer on Chouchou!",
];
const tag = (words) => `#${words.replace(/[^\p{L}\p{N}]/gu, "")}`;

/** The first line also tells whether a post is already up, so it must stay the same for one person. */
export const firstLine = ({ name, group }) => `Happy birthday, ${name} of ${group}! 🎂`;

/** Only on Instagram: on Facebook a name typed by a program is not a link. */
const tagged = ({ id }) => { const [group, member] = id.split("/"); return [group, [member]]; };

export function captions(person, turn) {
  const line = lines[turn % lines.length];
  const tags = `${tag(`Happy ${person.name} Day`)} ${tag(person.group)}`;
  return {
    facebook: `${firstLine(person)}\n\n${line}\nhttps://mychouchou.pages.dev/groups/${person.id}\n\n${tags}`,
    instagram: `${firstLine(person)}\n\n${line} Link in bio ⭐\n\n${instagramTags(...tagged(person))}\n\n${tags} #Chouchou`,
  };
}

/** Whether one of these posts greets this person already, in the last three days. */
export const alreadyUp = (posts, person, now) => posts.some((p) => (p.message ?? p.caption ?? "").startsWith(firstLine(person)) && now - new Date(p.created_time ?? p.timestamp).getTime() < 3 * 86_400_000);
