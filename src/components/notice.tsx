"use client";

import { useEffect, useRef, useState } from "react";
import { usePath, useWords } from "./lang";
import { Mascot } from "./mascot";
import { Button, ButtonLink } from "./ui";

const KEY = "chouchou-notice";
/** Give a new notice a new name, so people who closed the last one see it once too. */
const NOTICE = "apply-2026-12";

/** News from the site, shown once in each browser. To retire it, remove <Notice /> from shell.tsx. */
export function Notice() {
  const t = useWords();
  const path = usePath();
  const quiet = path.startsWith("/admin") || path === "/apply"; // Not on the page the notice leads to.
  const box = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (quiet) return;
    let seen: string | null = null;
    try { seen = localStorage.getItem(KEY); } catch {}
    if (seen === NOTICE) return;
    const timer = window.setTimeout(() => setOpen(true), 600); // The page shows first.
    return () => window.clearTimeout(timer);
  }, [quiet]);
  // The focus goes to the notice itself, so its button does not open with an outline around it.
  useEffect(() => { if (open) { box.current?.showModal(); box.current?.focus(); } }, [open]);

  if (!open) return null;
  // Closing by a button, the link or the Escape key all end here.
  const done = () => { try { localStorage.setItem(KEY, NOTICE); } catch {} setOpen(false); };
  return (
    <dialog ref={box} className="loading notice" aria-labelledby="notice-title" tabIndex={-1} onClose={done} onClick={(e) => { if ((e.target as Element).closest("a")) box.current?.close(); }}>
      <div className="loading-star"><Mascot size={110} /></div>
      <h2 id="notice-title">{t.noticeTitle}</h2>
      <p>{t.noticePhotos}</p>
      <p>{t.noticeCommunity}</p>
      <div className="row">
        <ButtonLink look="pink" href="/apply">{t.apply}</ButtonLink>
        <Button look="quiet" onClick={() => box.current?.close()}>{t.notNow}</Button>
      </div>
    </dialog>
  );
}
