import type { Born } from "./data";

// Shared by the browser and the server. The words are in i18n/words.ts. Fans only pick, so there is nothing to moderate.
export const BIRTHDAY_CHEERS = ["birthday", "wish"] as const;
export const DAILY_CHEERS = ["shine", "love", "proud", "music", "smile", "rest"] as const;
export type Cheer = (typeof BIRTHDAY_CHEERS)[number] | (typeof DAILY_CHEERS)[number];

/** Totals for one member, and the cheer this person sent today. */
export type Cheers = { totals: Partial<Record<Cheer, number>>; animals: string[]; mine: Cheer | null };

const HOUR = 3_600_000;
/** True while it is the birthday anywhere on Earth, so nobody misses it because of their time zone. */
export function isBirthdaySomewhere(born: Born | undefined, now: number) {
  return !!born && [-12, 0, 14].some((hours) => {
    const there = new Date(now + hours * HOUR);
    return there.getUTCMonth() + 1 === born.month && there.getUTCDate() === born.day;
  });
}

export const cheersFor = (born: Born | undefined, now: number): Cheer[] => (isBirthdaySomewhere(born, now) ? [...BIRTHDAY_CHEERS, ...DAILY_CHEERS] : [...DAILY_CHEERS]);
