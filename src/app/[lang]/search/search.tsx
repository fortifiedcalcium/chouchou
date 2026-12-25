"use client";

import { useState } from "react";
import { useLang, useWords } from "@/components/lang";
import { Mascot } from "@/components/mascot";
import { Results } from "@/components/results";
import { Button, ButtonLink, Icon, SearchBox } from "@/components/ui";
import { everyoneIn } from "@/lib/i18n/names";
import { useSearch } from "@/lib/use-search";

export function Search() {
  const t = useWords();
  const people = everyoneIn(useLang());
  const [query, setQuery] = useState("");
  const found = useSearch(query);
  return (
    <div className="search-page">
      <h1 className="vh">{t.search}</h1>
      <SearchBox id="search" label={t.searchAll} clear={t.clearSearch} placeholder={t.searchHint} value={query} onChange={setQuery} />
      <p aria-live="polite" className="vh">{t.results(found.length)}</p>
      {found.length > 0 ? (
        <Results found={found} />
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
