"use client";

import { groupsIn } from "@/lib/i18n/names";
import { useTurn } from "@/lib/use-turn";
import { GroupShowcase } from "./group-showcase";
import { useLang } from "./lang";

/** The home page spot that goes to a different group each week. `built` is whose turn it was when the page was built. */
export function GroupOfTheWeek({ built }: { built: number }) {
  const groups = groupsIn(useLang());
  const turn = useTurn(groups.length);
  const group = groups[turn ?? built];
  // Until the week is known it keeps its room, and shows only if `turnScript` says the group is right, so nobody sees the wrong one flash by.
  return (
    <div className={turn === null ? "week-wait" : undefined} data-turn={`${built}/${groups.length}`}>
      <GroupShowcase key={group.slug} group={group} heading="h2" weekly />
    </div>
  );
}
