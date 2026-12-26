import { findGroup, type Group, type Member } from "./data";
import { factsAboutMember } from "./facts";
import type { Lang } from "./i18n/lang";
import { valueIn } from "./i18n/names";
import type { Words } from "./i18n/words";
import { en } from "./i18n/words/en";

/** The details on a member page, in the reader's language. `en` is the English name of each, for the owner. Without a value nothing is known yet. */
export function memberRows(lang: Lang, t: Words, group: Group, m: Member): { label: string; en: string; value?: string }[] {
  const more = factsAboutMember(lang, group, m);
  // Every other way the name is written: in English letters, in Hangul, in the member's own script.
  const written = [findGroup(group.slug)?.members.find((x) => x.slug === m.slug)?.name, ...(more?.script.split(", ") ?? [])].filter((name) => name && name !== m.name).join(", ");
  return [
    { label: t.birthName, value: m.birthName, en: en.birthName }, { label: t.alsoWritten, value: written, en: en.alsoWritten }, { label: t.birthday, value: t.date(m.born), en: en.birthday }, { label: t.zodiac, value: m.zodiac, en: en.zodiac },
    { label: t.bornIn, value: t.place(valueIn(lang, more?.city), m.country), en: en.bornIn }, { label: t.nationality, value: valueIn(lang, more?.nationality), en: en.nationality }, { label: t.mbti, value: more?.mbti, en: en.mbti },
    { label: t.soloLabel, value: m.label, en: en.soloLabel }, { label: t.soloRelease, value: m.solo, en: en.soloRelease },
  ];
}
