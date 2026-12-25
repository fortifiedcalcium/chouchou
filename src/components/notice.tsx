"use client";

import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n/lang";
import { useAccount } from "@/lib/saved";
import { VERSION } from "@/lib/version";
import { usePath, useWords } from "./lang";
import { Mascot } from "./mascot";
import { Button, ButtonLink } from "./ui";

const KEY = "chouchou-notice";
/** Give a new notice a new name, so people who closed the last one see it once too. */
const NOTICE = "apply-2026-12";
const UPDATE = `version-${VERSION}`;
const NEW_LANGS: Lang[] = ["fil", "id", "es", "fr"];
/** The names of the notices this browser closed. */
const closed = () => { try { return (localStorage.getItem(KEY) ?? "").split(","); } catch { return []; } };

/**
 * News from the site, each shown once in each browser. People on the team get a welcome with their tools instead of the call for help,
 * once for each role. What is new in the site comes after that, at the next visit, so there is never more than one at a time.
 */
export function Notice() {
  const t = useWords();
  const path = usePath();
  const { me, lost } = useAccount();
  const team = me?.team;
  const first = team ? `team-${team}` : NOTICE;
  // Not before we know who this is, and not on the pages the notice leads to.
  const quiet = (!me && !lost) || path.startsWith("/admin") || path === "/apply" || path === "/team";
  const box = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<string | null>(null);
  const shown = useRef(false);

  useEffect(() => {
    if (quiet || shown.current) return;
    const seen = closed();
    const news = [first, UPDATE].find((name) => !seen.includes(name));
    if (!news) return;
    const timer = window.setTimeout(() => { shown.current = true; setOpen(news); }, 600); // The page shows first.
    return () => window.clearTimeout(timer);
  }, [quiet, first]);
  // The focus goes to the notice itself, so its button does not open with an outline around it.
  useEffect(() => { if (open) { box.current?.showModal(); box.current?.focus(); } }, [open]);

  if (!open) return null;
  // Closing by a button, the link or the Escape key all end here.
  const done = () => { try { localStorage.setItem(KEY, [...closed().filter(Boolean), open].join(",")); } catch {} setOpen(null); };
  const update = open === UPDATE;
  return (
    <dialog ref={box} className="loading notice" aria-labelledby="notice-title" tabIndex={-1} onClose={done} onClick={(e) => { if ((e.target as Element).closest("a")) box.current?.close(); }}>
      <div className="loading-star"><Mascot size={110} /></div>
      <h2 id="notice-title">{update ? t.updateTitle : team ? t.teamIn : t.noticeTitle}</h2>
      {update ? <><p className="notice-version">{t.version(VERSION)}</p><div className="notice-flags" aria-hidden="true">{NEW_LANGS.map((lang) => <img key={lang} src={`/flags/${lang}.svg`} alt="" width={40} height={30} className="flag" />)}</div><p>{t.updateText}</p><p>{t.updateNote}</p></> : team ? <><p>{t.teamInHint}</p><p>{t.teamWhere}</p></> : <><p>{t.noticePhotos}</p><p>{t.noticeCommunity}</p></>}
      <div className="row">
        {update ? <Button look="pink" onClick={() => box.current?.close()}>{t.gotIt}</Button> : (
          <>
            <ButtonLink look="pink" href={team ? "/team" : "/apply"}>{team ? t.tools[team] : t.apply}</ButtonLink>
            <Button look="quiet" onClick={() => box.current?.close()}>{t.notNow}</Button>
          </>
        )}
      </div>
    </dialog>
  );
}
