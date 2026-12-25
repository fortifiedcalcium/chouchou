"use client";

import { groups, type Group } from "@/lib/data";
import { Link, useWords } from "./lang";
import { SwipeRow } from "./swipe-row";

/** Switches the stickers or poll page to another group. */
export function GroupTabs({ page, current }: { page: "stickers" | "poll"; current: Group }) {
  const t = useWords();
  return (
    <SwipeRow label={t.chooseGroup} className="group-tabs" current={current.slug}>
      {groups.map((g) => (
        <Link key={g.slug} href={`/${page}/${g.slug}`} scroll={false} aria-current={g.slug === current.slug ? "page" : undefined} className={`btn ${g.slug === current.slug ? "btn-pink" : "btn-surface"}`}>
          {g.name}
        </Link>
      ))}
    </SwipeRow>
  );
}
