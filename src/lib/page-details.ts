import { findGroup, memberId, type Group, type Member } from "./data";
import { edited, editedFacts, type FactEdit } from "./fact-edits";
import { factsAboutGroup, factsAboutMember } from "./facts";
import type { Lang } from "./i18n/lang";
import { findGroupIn, valueIn } from "./i18n/names";
import type { Words } from "./i18n/words";
import { en } from "./i18n/words/en";
import { socialRows } from "./social";

/** The details on a member page, in the reader's language. `en` is the English name of each, for the owner. Without a value nothing is known yet. */
export function memberRows(lang: Lang, t: Words, group: Group, m: Member): { label: string; en: string; value?: string }[] {
  const more = factsAboutMember(lang, group, m);
  // Every other way the name is written: in English letters, in Hangul, in the member's own script.
  const written = [findGroup(group.slug)?.members.find((x) => x.slug === m.slug)?.name, ...(more?.script.split(", ") ?? [])].filter((name) => name && name !== m.name).join(", ");
  return [
    { label: t.birthName, value: m.birthName, en: en.birthName }, { label: t.alsoWritten, value: written, en: en.alsoWritten }, { label: t.birthday, value: m.born && t.date(m.born), en: en.birthday }, { label: t.zodiac, value: m.zodiac, en: en.zodiac },
    { label: t.bornIn, value: m.country && t.place(valueIn(lang, more?.city), m.country), en: en.bornIn }, { label: t.nationality, value: valueIn(lang, more?.nationality), en: en.nationality }, { label: t.mbti, value: more?.mbti, en: en.mbti },
    { label: t.soloLabel, value: m.label, en: en.soloLabel }, { label: t.soloRelease, value: m.solo, en: en.soloRelease },
  ];
}

export type Item = { label: string; en: string; value?: string };
/** Everything that can be changed on a group or member page, as it shows with these changes. */
export function pageItems(lang: Lang, t: Words, about: string, edits: FactEdit[]): { rows: Item[]; facts: string[] } {
  const group = findGroupIn(lang, about.split("/")[0]);
  if (!group) return { rows: [], facts: [] };
  const m = group.members.find((x) => memberId(group, x) === about);
  const social = m ? socialRows(about) : [];
  const rows: Item[] = m
    ? [
        { label: t.positions, en: "Positions", value: t.listed(m.positions) }, ...memberRows(lang, t, group, m),
        { label: "Instagram", en: "Instagram", value: social.find((s) => s.site === "Instagram")?.shown }, ...social.filter((s) => s.site !== "Instagram").map((s) => ({ label: s.site, en: s.site, value: s.shown })),
      ]
    : [{ label: t.about, en: "About", value: group.about }, { label: t.latestRelease, en: "Latest release", value: group.release.title }, { label: t.albumKind, en: "Kind of release", value: group.release.detail }];
  const facts = m ? factsAboutMember(lang, group, m)?.facts ?? [] : factsAboutGroup(lang, group);
  return { rows: rows.map((r) => ({ ...r, value: edited(edits, about, r.en, lang, r.value) || undefined })), facts: editedFacts(edits, about, lang, facts) };
}
