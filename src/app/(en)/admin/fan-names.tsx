"use client";

import { useEffect, useState } from "react";
import { AnimalFace, type Animal } from "@/components/art";
import { Button, Icon, SearchBox } from "@/components/ui";
import { during, patience } from "@/lib/waiting";

type Row = { code: string; nickname: string; animal: Animal; hidden: number };
const PAGE = 20;
const PROBLEM = "Something went wrong. Please try again.";

/** Every nickname on the site, newest first. Hiding one also closes that fan's card. */
export function FanNames({ adminKey }: { adminKey: string }) {
  const [rows, setRows] = useState<Row[]>();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [problem, setProblem] = useState("");

  useEffect(() => {
    during(fetch("/api/admin/fans", { headers: { "x-admin-key": adminKey }, signal: patience() }))
      .then(async (r) => { if (!r.ok) throw new Error(); setRows(((await r.json()) as { fans: Row[] }).fans); })
      .catch(() => setProblem(PROBLEM));
  }, [adminKey]);

  async function hide(code: string, hidden: boolean) {
    setProblem("");
    try {
      const response = await during(fetch("/api/admin/fans", { method: "POST", signal: patience(), headers: { "x-admin-key": adminKey, "Content-Type": "application/json" }, body: JSON.stringify({ code, hidden }) }));
      if (!response.ok) throw new Error();
      setRows((all) => all?.map((r) => (r.code === code ? { ...r, hidden: hidden ? 1 : 0 } : r)));
    } catch {
      setProblem(PROBLEM);
    }
  }

  const found = (rows ?? []).filter((r) => r.nickname.toLowerCase().includes(search.trim().toLowerCase()));
  const pages = Math.max(1, Math.ceil(found.length / PAGE));
  return (
    <>
      <p className="admin-intro">Nicknames fans picked for their cards, newest first. Hide one if it is rude or gives away who someone is. The fan is asked to pick another, and their card stays closed until you show it again.</p>
      <p role="alert" className="is-problem">{problem}</p>
      <SearchBox id="fan-search" label="Search nicknames" clear="Clear search" placeholder="Search nicknames" value={search} onChange={(v) => { setSearch(v); setPage(0); }} />
      {rows && found.length === 0 && <p className="admin-intro">{rows.length ? "No nickname like that." : "No fan cards yet."}</p>}
      <ul className="fan-list">
        {found.slice(page * PAGE, (page + 1) * PAGE).map((r) => (
          <li key={r.code}>
            <AnimalFace animal={r.animal} size={36} />
            <b className={r.hidden ? "is-hidden" : undefined}>{r.nickname}</b>
            <span className="fan-actions"><Button look={r.hidden ? "pink" : "quiet"} aria-label={`${r.hidden ? "Show" : "Hide"} ${r.nickname}`} onClick={() => hide(r.code, !r.hidden)}>{r.hidden ? "Show again" : "Hide"}</Button></span>
          </li>
        ))}
      </ul>
      {pages > 1 && (
        <div className="tiles-pager">
          <Button className="round" aria-label="Newer" disabled={page === 0} onClick={() => setPage(page - 1)}><Icon name="left" /></Button>
          <span aria-live="polite">{page + 1} of {pages}</span>
          <Button className="round" aria-label="Older" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}><Icon name="right" /></Button>
        </div>
      )}
    </>
  );
}
