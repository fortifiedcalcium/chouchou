"use client";

import { useState } from "react";
import type { NameRow } from "@/lib/team-rules";
import { AnimalFace } from "./art";
import { useWords } from "./lang";
import { Button, Icon, SearchBox } from "./ui";

const PAGE = 20;

/** Every nickname on the site, newest first. The owner and moderators use the same list. Hiding a name also closes that fan's card. */
export function FanNames({ names, owner, onHide }: { names: NameRow[]; owner?: boolean; onHide: (id: string, hidden: boolean) => Promise<void> }) {
  const t = useWords();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [problem, setProblem] = useState("");

  async function hide(id: string, hidden: boolean) {
    setProblem("");
    try { await onHide(id, hidden); } catch { setProblem(t.didNotWork); }
  }

  const found = names.filter((r) => r.nickname.toLowerCase().includes(search.trim().toLowerCase()));
  const pages = Math.max(1, Math.ceil(found.length / PAGE));
  return (
    <>
      <p className="admin-intro">{t.namesIntro}</p>
      <p role="alert" className="is-problem">{problem}</p>
      <SearchBox id="fan-search" label={t.namesSearch} clear={t.clearSearch} placeholder={t.namesSearch} value={search} onChange={(v) => { setSearch(v); setPage(0); }} />
      {found.length === 0 && <p className="admin-intro">{t.namesNone}</p>}
      <ul className="fan-list">
        {found.slice(page * PAGE, (page + 1) * PAGE).map((r) => (
          <li key={r.id}>
            <AnimalFace animal={r.animal} size={36} />
            <b className={r.hidden ? "is-hidden" : undefined}>{r.nickname}</b>
            <span className="fan-actions">
              {r.locked && !owner ? <span className="muted">{t.namesLocked}</span> : <Button look="quiet" aria-label={`${r.hidden ? t.namesShow : t.namesHide}: ${r.nickname}`} onClick={() => hide(r.id, !r.hidden)}>{r.hidden ? t.namesShow : t.namesHide}</Button>}
            </span>
          </li>
        ))}
      </ul>
      {pages > 1 && (
        <div className="tiles-pager">
          <Button className="round" aria-label={t.newer} disabled={page === 0} onClick={() => setPage(page - 1)}><Icon name="left" /></Button>
          <span aria-live="polite">{page + 1} / {pages}</span>
          <Button className="round" aria-label={t.older} disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}><Icon name="right" /></Button>
        </div>
      )}
    </>
  );
}
