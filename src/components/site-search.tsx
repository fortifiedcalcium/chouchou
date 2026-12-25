"use client";

import { useEffect, useRef, useState } from "react";
import { useSearch } from "@/lib/use-search";
import { useWords } from "./lang";
import { SearchBox } from "./ui";
import { Results } from "./results";

/** The one search bar, the same on Home and on Groups. Results open under it, over the page, so nothing below jumps. */
export function SiteSearch() {
  const t = useWords();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const found = useSearch(query);
  const showing = open && query.trim() !== "";

  useEffect(() => {
    const close = (e: Event) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("focusin", close); };
  }, []);

  return (
    <div ref={box} className="site-search" onFocus={() => setOpen(true)} onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}>
      <SearchBox
        id="site-search" label={t.searchAll} clear={t.clearSearch} placeholder={t.searchHint} value={query}
        onChange={(value) => { setQuery(value); setOpen(true); }}
        onEnter={() => { if (query.trim()) box.current?.querySelector<HTMLAnchorElement>(".results a")?.click(); }}
      />
      <p aria-live="polite" className="vh">{showing && t.results(found.length)}</p>
      {showing && (
        <div className="search-results">
          {found.length > 0 ? <Results found={found} /> : <p><b>{t.noStar}</b></p>}
        </div>
      )}
    </div>
  );
}
