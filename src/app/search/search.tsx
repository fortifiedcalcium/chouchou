"use client";

import Link from "next/link";
import { useState } from "react";
import { Mascot } from "@/components/art";
import { Button, ButtonLink, Icon, SearchBox } from "@/components/ui";
import { groups, isFull, memberHref } from "@/lib/data";
import { matches } from "@/lib/match";

const everything = [
  ...groups.map((g) => ({ name: g.name, kind: "Group", href: `/groups/${g.slug}` })),
  ...groups.filter(isFull).flatMap((g) => g.profile.members.map((m) => ({ name: m.name, kind: g.name, href: memberHref(g, m) }))),
];

export function Search() {
  const [query, setQuery] = useState("");
  const found = everything.filter((x) => matches(x.name, query));
  return (
    <div className="search-page">
      <h1 className="vh">Search</h1>
      <SearchBox id="search" label="Search groups and members" placeholder="Group or member name" value={query} onChange={setQuery} />
      <p aria-live="polite" className="vh">{found.length} {found.length === 1 ? "result" : "results"}</p>
      {found.length > 0 ? (
        <ul className="results">
          {found.map((x) => (
            <li key={x.href}><Link href={x.href}><span><b>{x.name}</b><span className="muted">{x.kind}</span></span><Icon name="right" /></Link></li>
          ))}
        </ul>
      ) : (
        <div className="empty no-star">
          <Mascot size={160} mood="wow" />
          <h2>No star found</h2>
          <p>Check the spelling, or try one of these.</p>
          <div className="row">{["BLACKPINK", "Rosé", "IZNA"].map((s) => <Button key={s} onClick={() => setQuery(s)}>{s}</Button>)}</div>
          <ButtonLink look="pink" href="/groups" className="wide">See all groups<Icon name="right" /></ButtonLink>
        </div>
      )}
    </div>
  );
}
