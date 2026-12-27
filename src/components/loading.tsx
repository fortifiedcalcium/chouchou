"use client";

import { useEffect, useRef, useState } from "react";
import { dismiss, useWaits } from "@/lib/waiting";
import { useWords } from "./lang";
import { Mascot } from "./mascot";
import { LoadingLogo, useLoadingLogo } from "./logo";
import { Button } from "./ui";

const MOMENT = 400; // Quicker loads show nothing.
const STAY = 500; // Once it shows it stays this long, so it does not flash or blink between two waits.
const SLOW = 10_000;

/** The logo over the softly hidden page while data loads, with the star hopping on its letters. It says so when loading is slow, and turns into a card when it fails. */
export function Loading() {
  const waits = useWaits();
  const failed = waits.some((w) => w.failed);
  const busy = waits.length > 0;
  const [open, setOpen] = useState(false);
  const openedAt = useRef(0);
  const logo = useLoadingLogo(busy);

  useEffect(() => {
    if (busy === open) return;
    const wait = busy ? (failed ? 0 : MOMENT) : Math.max(150, openedAt.current + STAY - Date.now());
    const timer = window.setTimeout(() => { openedAt.current = Date.now(); setOpen(busy); }, wait);
    return () => window.clearTimeout(timer);
  }, [busy, failed, open]);

  return open ? <Popup failed={failed} logo={logo} retry={failed ? () => waits.forEach((w) => w.failed && w.retry?.()) : undefined} /> : null;
}

function Popup({ failed, logo, retry }: { failed: boolean; logo: boolean; retry?: () => void }) {
  const t = useWords();
  const box = useRef<HTMLDialogElement>(null);
  const [slow, setSlow] = useState(false);

  // A real dialog: it covers other pop-ups, keeps the keyboard inside, and gives the focus back at the end.
  useEffect(() => {
    const el = box.current!;
    el.showModal();
    return () => el.close();
  }, []);
  useEffect(() => {
    if (failed) return;
    const timer = window.setTimeout(() => setSlow(true), SLOW);
    return () => { window.clearTimeout(timer); setSlow(false); };
  }, [failed]);

  return (
    <dialog ref={box} className={failed ? "loading is-failed" : "loading"} aria-labelledby="loading-title" aria-busy={!failed} tabIndex={-1} onCancel={(e) => { e.preventDefault(); if (failed || slow) dismiss(); }}>
      {logo && !failed ? <LoadingLogo /> : <div className="loading-star"><Mascot size={120} mood={failed ? "sad" : "happy"} /></div>}
      <div role="status">
        <h2 id="loading-title">{failed ? t.loadFailed : t.loading}</h2>
        {(failed || slow) && <p>{failed ? t.loadFailedHint : t.loadingSlow}</p>}
      </div>
      {(failed || slow) && (
        <div className="row">
          {retry && <Button look="pink" onClick={retry}>{t.tryAgain}</Button>}
          <Button look={failed ? "quiet" : "surface"} onClick={dismiss}>{t.close}</Button>
        </div>
      )}
    </dialog>
  );
}
