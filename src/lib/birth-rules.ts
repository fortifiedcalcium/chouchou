// Shared by the browser, the server and the job that puts accepted birthdays in the files.
const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

/** "December 4, 2004" or "2004-12-04" as year-month-day. Null when it is not a real day, or not a likely one for a member. */
export function readBirth(x: unknown): string | null {
  if (typeof x !== "string") return null;
  const text = x.trim();
  const words = text.match(/^([a-z]+) (\d{1,2}),? (\d{4})$/i);
  const [year, month, day] = words ? [Number(words[3]), MONTHS.indexOf(words[1].toLowerCase()) + 1, Number(words[2])] : (text.match(/^(\d{4})-(\d{2})-(\d{2})$/) ?? []).slice(1).map(Number);
  if (!year || !month || !day) return null;
  const iso = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const time = Date.parse(iso);
  // Dates such as February 30 turn into another day.
  return Number.isFinite(time) && new Date(time).toISOString().startsWith(iso) && year > 1980 && year < 2020 ? iso : null;
}

const SIGNS: [string, number][] = [["Capricorn", 119], ["Aquarius", 218], ["Pisces", 320], ["Aries", 419], ["Taurus", 520], ["Gemini", 620], ["Cancer", 722], ["Leo", 822], ["Virgo", 922], ["Libra", 1022], ["Scorpio", 1121], ["Sagittarius", 1221], ["Capricorn", 1231]];
/** The zodiac sign of a birthday. The change between two signs can fall a day earlier or later, depending on the year. */
export const signOf = (iso: string) => SIGNS.find(([, last]) => Number(iso.slice(5, 7)) * 100 + Number(iso.slice(8, 10)) <= last)![0];
