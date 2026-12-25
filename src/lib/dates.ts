import type { Member } from "./data";

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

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

// Rounding covers the days that are 23 or 25 hours long.
export const daysBetween = (from: Date, to: Date) => Math.round((to.getTime() - from.getTime()) / 86_400_000);
export const monthDay = (born: { month: number; day: number }) => `${MONTHS[born.month - 1]} ${born.day}`;
export const fullDate = (born: Member["born"]) => `${monthDay(born)}, ${born.year}`;
