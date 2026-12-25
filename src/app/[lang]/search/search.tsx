"use client";

import { useEffect, useState } from "react";
import { Link, useLang, useWords } from "@/components/lang";
import { Mascot } from "@/components/mascot";
import { Button, ButtonLink, Icon, SearchBox } from "@/components/ui";
import { everyone, groups, memberHref, memberId } from "@/lib/data";
import { everyoneIn, hangulNames, spellings } from "@/lib/i18n/names";
import { matches } from "@/lib/match";

export function Search() {
  const t = useWords();
  const people = everyoneIn(useLang());
  const [query, setQuery] = useState("");
  // Coming from the search button on Home, people can type right away.
  useEffect(() => { if (window.location.hash === "#search") document.getElementById("search")?.focus(); }, []);
  // Every spelling finds a person, whatever language the page is in.
  const found = [
    ...groups.map((g) => ({ name: g.name, kind: t.group, href: `/groups/${g.slug}`, spelled: [g.name, hangulNames[g.slug]] })),
    ...people.map(({ group, member }, i) => ({ name: member.name, kind: group.name, href: memberHref(group, member), spelled: spellings(memberId(group, member), everyone[i].member.name) })),
  ].filter((x) => matches(x.spelled, query));
  return (
    <div className="search-page">
      <h1 className="vh">{t.search}</h1>
      <SearchBox id="search" label={t.searchAll} clear={t.clearSearch} placeholder={t.searchHint} value={query} onChange={setQuery} />
      <p aria-live="polite" className="vh">{t.results(found.length)}</p>
      {found.length > 0 ? (
        <ul className="results">
          {found.map((x) => (
            <li key={x.href}><Link href={x.href}><span><b>{x.name}</b><span className="muted">{x.kind}</span></span><Icon name="right" /></Link></li>
          ))}
        </ul>
      ) : (
        <div className="empty no-star">
          <Mascot size={160} mood="wow" />
          <h2>{t.noStar}</h2>
          <p>{t.checkSpelling}</p>
          <div className="row">{["BLACKPINK", people[2].member.name, "IZNA"].map((s) => <Button key={s} onClick={() => setQuery(s)}>{s}</Button>)}</div>
          <ButtonLink look="pink" href="/groups" className="wide">{t.seeAllGroups}<Icon name="right" /></ButtonLink>
        </div>
      )}
    </div>
  );
}
