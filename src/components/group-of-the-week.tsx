"use client";

import { groupsIn } from "@/lib/i18n/names";
import { useTurn } from "@/lib/week";
import { GroupShowcase } from "./group-showcase";
import { useLang } from "./lang";

/** The home page spot that goes to a different group each week. */
export function GroupOfTheWeek() {
  const groups = groupsIn(useLang());
  const turn = useTurn(groups.length);
  const group = groups[turn ?? 0];
  // Until the week is known it keeps its room but stays hidden, so nobody sees the wrong group flash by.
  return (
    <div style={{ visibility: turn === null ? "hidden" : undefined }}>
      <GroupShowcase key={group.slug} group={group} heading="h2" weekly />
    </div>
  );
}
