// When the birthday greetings go up on Facebook and Instagram: 11 at night in the Philippines, the night before (owner's standard, 2026-12-26).
// That is midnight in Korea. Shared by the posting job and the Posts page.
const HOUR = 3_600_000;
/** `day` is the birthday, as year-month-day. */
export const greetingAt = (day: string) => Date.parse(day) - 9 * HOUR;
/** Whose turn it is. The job starts up to five and a half hours early, because GitHub starts it hours late or not at all, and waits for the right moment. */
export const greetingDay = (now: number) => new Date(now + 14.5 * HOUR).toISOString().slice(0, 10);
