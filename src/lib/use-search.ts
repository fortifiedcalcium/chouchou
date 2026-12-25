"use client";

import { useLang, useWords } from "@/components/lang";
import { everyone, groups, memberHref, memberId } from "./data";
import { everyoneIn, hangulNames, spellings } from "./i18n/names";
import { closeness } from "./match";

/** Groups and members whose name contains what was typed, the closest names first. */
export function useSearch(query: string) {
  const t = useWords();
  // Every spelling finds a person, whatever language the page is in.
  return [
    ...groups.map((g) => ({ name: g.name, kind: t.group, href: `/groups/${g.slug}`, spelled: [g.name, hangulNames[g.slug]] })),
    ...everyoneIn(useLang()).map(({ group, member }, i) => ({ name: member.name, kind: group.name, href: memberHref(group, member), spelled: spellings(memberId(group, member), everyone[i].member.name) })),
  ].map((x) => ({ ...x, near: closeness(x.spelled, query) })).filter((x) => x.near > 0).sort((a, b) => b.near - a.near);
}
