import type { Member } from "./data";

/** Everyone's next birthday, soonest first. */
export function nextBirthdays<T extends { member: Member }>(people: T[], today: Date): (T & { date: Date })[] {
  return people
    .map((person) => {
      const { month, day } = person.member.born;
      let date = new Date(today.getFullYear(), month - 1, day);
      if (date < today) date = new Date(today.getFullYear() + 1, month - 1, day);
      return { ...person, date };
    })
    .sort((a, b) => a.date.getTime() - b.date.getTime());
}

/** Everyone whose birthday comes next: usually one person, more when they share the day. */
export const firstOf = <T extends { date: Date }>(people: T[]) => people.filter((p) => p.date.getTime() === people[0].date.getTime());

// Rounding covers the days that are 23 or 25 hours long.
export const daysBetween = (from: Date, to: Date) => Math.round((to.getTime() - from.getTime()) / 86_400_000);
