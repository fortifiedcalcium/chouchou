"use client";

import { useEffect, useRef, useState } from "react";
import { useAccount } from "@/lib/saved";
import { usePath, useWords } from "./lang";
import { Mascot } from "./mascot";
import { Button, ButtonLink } from "./ui";

const KEY = "chouchou-notice";
/** Give a new notice a new name, so people who closed the last one see it once too. */
const NOTICE = "apply-2026-12";

/** News from the site, shown once in each browser. People on the team get a welcome with their tools instead, once for each role. */
export function Notice() {
  const t = useWords();
  const path = usePath();
  const { me, lost } = useAccount();
  const team = me?.team;
  const news = team ? `team-${team}` : NOTICE;
  // Not before we know who this is, and not on the pages the notice leads to.
  const quiet = (!me && !lost) || path.startsWith("/admin") || path === "/apply" || path === "/team";
  const box = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (quiet) return;
    let seen: string | null = null;
    try { seen = localStorage.getItem(KEY); } catch {}
    if (seen === news) return;
    const timer = window.setTimeout(() => setOpen(true), 600); // The page shows first.
    return () => window.clearTimeout(timer);
  }, [quiet, news]);
  // The focus goes to the notice itself, so its button does not open with an outline around it.
  useEffect(() => { if (open) { box.current?.showModal(); box.current?.focus(); } }, [open]);

  if (!open) return null;
  // Closing by a button, the link or the Escape key all end here.
  const done = () => { try { localStorage.setItem(KEY, news); } catch {} setOpen(false); };
  return (
    <dialog ref={box} className="loading notice" aria-labelledby="notice-title" tabIndex={-1} onClose={done} onClick={(e) => { if ((e.target as Element).closest("a")) box.current?.close(); }}>
      <div className="loading-star"><Mascot size={110} /></div>
      <h2 id="notice-title">{team ? t.teamIn : t.noticeTitle}</h2>
      {team ? <><p>{t.teamInHint}</p><p>{t.teamWhere}</p></> : <><p>{t.noticePhotos}</p><p>{t.noticeCommunity}</p></>}
      <div className="row">
        <ButtonLink look="pink" href={team ? "/team" : "/apply"}>{team ? t.tools[team] : t.apply}</ButtonLink>
        <Button look="quiet" onClick={() => box.current?.close()}>{t.notNow}</Button>
      </div>
    </dialog>
  );
}
