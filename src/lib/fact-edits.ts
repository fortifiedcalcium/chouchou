import { LANG_NAMES, LANGS, type Lang } from "./i18n/lang";

// Facts the owner changed on /admin. They are laid over the ones in data.ts and facts.ts when a page opens, in the order they were made.
// `en` says which part, by its English name. `old` is empty for something added, `now` is empty for something removed.
export type FactEdit = { about: string; en: string; lang: Lang; old: string; now: string };

export const FACT = "Fact";
export const LONGEST_FACT = 400;
export const MOST_EDITS = 400;
/** The birthday also runs the countdown, the calendar, the cheers and the greetings, so it goes into the files, by itself (birth-store.ts). */
export const BIRTHDAY = "Birthday";
/** Follows the birthday, so nobody writes it. */
export const ZODIAC = "Zodiac sign";
/** A YouTube name does not tell its address. These change only in the files. */
export const LOCKED = [ZODIAC, "YouTube"];

/** From the name of a language, as a suggestion has it. */
export const langOf = (name: string) => LANGS.find((l) => LANG_NAMES[l] === name);
export const oneLine = (text: string) => text.replace(/\s+/g, " ").trim();
/** An English change also counts for a language that shows the very same words, such as a title or a personality type. */
const counts = (e: FactEdit, about: string, en: string, lang: Lang) => e.about === about && e.en === en && (e.lang === lang || e.lang === "en");

/** One detail with its changes. "" when there is nothing to show. */
export function edited(edits: FactEdit[], about: string, en: string, lang: Lang, value = ""): string {
  let now = value;
  for (const e of edits) if (counts(e, about, en, lang) && oneLine(now) === e.old) now = e.now;
  return now;
}

/** The list of facts with its changes. A new fact shows only in the language it was written in. */
export function editedFacts(edits: FactEdit[], about: string, lang: Lang, facts: string[]): string[] {
  let now = facts;
  for (const e of edits) {
    if (!counts(e, about, FACT, lang)) continue;
    if (!e.old) { if (e.lang === lang && !now.includes(e.now)) now = [...now, e.now]; }
    else now = now.map((f) => (oneLine(f) === e.old ? e.now : f)).filter(Boolean);
  }
  return now;
}

/** Adds a change. One that goes on from the last change of the same words takes its place, so the list stays short. */
export function withEdit(edits: FactEdit[], next: FactEdit): FactEdit[] {
  const at = edits.findLastIndex((e) => e.about === next.about && e.en === next.en && e.lang === next.lang && next.old !== "" && e.now === next.old);
  if (at < 0 || edits.some((e, i) => i > at && e.about === next.about && e.en === next.en && e.old === next.old)) return [...edits, next];
  const joined = { ...edits[at], now: next.now };
  return joined.old === joined.now ? edits.filter((_, i) => i !== at) : edits.map((e, i) => (i === at ? joined : e));
}

/** An account name with its @, also from a pasted address. Null when it cannot be one. */
export function cleanAccount(site: string, text: string): string | null {
  const name = text.trim().replace(/^https:\/\/(www\.)?(instagram|tiktok)\.com\//i, "").replace(/^@/, "").replace(/\/?(\?.*)?$/, "");
  return /^[\w.]{1,30}$/.test(name) && ["Instagram", "TikTok"].includes(site) ? `@${name}` : null;
}
