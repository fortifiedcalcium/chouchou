"use client";

import { useEffect, useRef } from "react";
import { groups, type Group } from "@/lib/data";
import { Link, useWords } from "./lang";

/** Switches the stickers or poll page to another group. */
export function GroupTabs({ page, current }: { page: "stickers" | "poll"; current: Group }) {
  const t = useWords();
  const row = useRef<HTMLElement>(null);
  // On a phone the row scrolls sideways, so bring the current group into view.
  useEffect(() => {
    const tab = row.current?.querySelector<HTMLElement>("[aria-current]");
    if (row.current && tab) row.current.scrollLeft = tab.offsetLeft - (row.current.clientWidth - tab.offsetWidth) / 2;
  }, [current.slug]);
  return (
    <nav aria-label={t.chooseGroup} className="group-tabs" ref={row}>
      {groups.map((g) => (
        <Link key={g.slug} href={`/${page}/${g.slug}`} scroll={false} aria-current={g.slug === current.slug ? "page" : undefined} className={`btn ${g.slug === current.slug ? "btn-pink" : "btn-surface"}`}>
          {g.name}
        </Link>
      ))}
    </nav>
  );
}
