"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useWords } from "./lang";
import { Button } from "./ui";

export type Question = { title: string; text?: ReactNode; /** What happens, as a button: a verb, never only "Yes". */ yes: string; no?: string; go: () => void; /** For a question about something good, such as sharing a card. */ kind?: boolean };

/** The one way the site asks before something that is hard to undo. Give `ask` a question, and show `box` anywhere in the page. */
export function useAsk(): [ask: (question: Question) => void, box: ReactNode] {
  const [question, setQuestion] = useState<Question>();
  return [setQuestion, question && <AskFirst {...question} onClose={() => setQuestion(undefined)} />];
}

function AskFirst({ title, text, yes, no, go, kind, onClose }: Question & { onClose: () => void }) {
  const t = useWords();
  const box = useRef<HTMLDialogElement>(null);
  // The focus goes to the box itself, so neither answer is chosen by a stray Enter.
  useEffect(() => { box.current?.showModal(); box.current?.focus(); }, []);
  return (
    <dialog ref={box} role="alertdialog" className="loading notice ask-first" aria-labelledby="ask-title" aria-describedby={text ? "ask-text" : undefined} tabIndex={-1} onClose={onClose}>
      <h2 id="ask-title">{title}</h2>
      {text && <div id="ask-text">{text}</div>}
      <div className="row">
        <Button look={kind ? "pink" : "quiet"} className={kind ? undefined : "btn-careful"} onClick={() => { box.current?.close(); go(); }}>{yes}</Button>
        <Button look={kind ? "quiet" : "pink"} onClick={() => box.current?.close()}>{no ?? t.cancel}</Button>
      </div>
    </dialog>
  );
}
