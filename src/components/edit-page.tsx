"use client";

import { createContext, use, useEffect, useRef, useState, type ReactNode } from "react";
import { LANG_NAMES } from "@/lib/i18n/lang";
import { useAccount } from "@/lib/saved";
import { sendIdea, sendPhoto } from "@/lib/send";
import { cleanLink, cleanText, TEXT } from "@/lib/team-rules";
import { useLang, useWords } from "./lang";
import { PhotoPick, type PickedPhoto } from "./photo-pick";
import { Button, Icon } from "./ui";

/** One thing on the page. `label` is what the reader sees, `en` is what the owner reads. Without a value it is a new fact, with a slot it is a photo. */
type Item = { label: string; en: string; value?: string; slot?: string };
const Editing = createContext<{ open: (item: Item) => void; sent: string[] } | null>(null);
const keyOf = (i: Item) => i.slot ?? `${i.en}: ${i.value ?? ""}`;
const LONGEST = 400;

/** Lets contributors suggest changes on the page itself. Everyone else sees the page as it always was. Nothing changes until the owner says yes. */
export function EditPage({ about, children }: { about: string; children: ReactNode }) {
  const t = useWords();
  const contributor = useAccount().me?.team === "contributor";
  const [on, setOn] = useState(false);
  const [item, setItem] = useState<Item>();
  const [sent, setSent] = useState<string[]>([]);
  const editing = contributor && on;
  return (
    <Editing value={editing ? { open: setItem, sent } : null}>
      {contributor && (
        <div className={on ? "edit-bar is-on" : "edit-bar"}>
          {on && <p>{t.editHint}</p>}
          {on && <Button look="quiet" onClick={() => setItem({ label: t.sendKinds.fact, en: "New fact" })}>{t.sendKinds.fact}</Button>}
          <Button look={on ? "pink" : "surface"} onClick={() => setOn(!on)}>{on ? t.editDone : <><Icon name="pencil" />{t.editPage}</>}</Button>
        </div>
      )}
      {children}
      {editing && item && <EditBox key={keyOf(item)} about={about} item={item} onSent={() => setSent((all) => [...all, keyOf(item)])} onClose={() => setItem(undefined)} />}
    </Editing>
  );
}

/** Puts a pencil beside something while a contributor is editing. */
export function Editable({ children, ...item }: Item & { children?: ReactNode }) {
  const t = useWords();
  const editing = use(Editing);
  if (!editing) return children;
  return (
    <>
      {children}
      {editing.sent.includes(keyOf(item))
        ? <span className="edit-sent">{t.sentStates.waiting}</span>
        : <button type="button" className="edit-pencil" aria-label={t.editThis(item.label)} onClick={() => editing.open(item)}><Icon name="pencil" size={18} /></button>}
    </>
  );
}

function EditBox({ about, item, onSent, onClose }: { about: string; item: Item; onSent: () => void; onClose: () => void }) {
  const t = useWords();
  const lang = useLang();
  const box = useRef<HTMLDialogElement>(null);
  const isNew = item.value === undefined;
  const [text, setText] = useState(item.slot ? "" : item.value ?? "");
  const [link, setLink] = useState("");
  const [photo, setPhoto] = useState<PickedPhoto>();
  const [allowed, setAllowed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  // The focus goes to the box itself, so nothing opens with an outline around it.
  useEffect(() => { box.current?.showModal(); box.current?.focus(); }, []);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const wish = text.trim();
    if (item.slot && !photo) return setProblem(t.sendNeed.photo);
    if ((item.slot || isNew) && !cleanText(wish)) return setProblem(t.sendNeed.text);
    if (!item.slot && !isNew && (!wish || wish === item.value)) return setProblem(t.editSame);
    if (!item.slot && (cleanLink(link) === null || (isNew && !link.trim()))) return setProblem(t.sendNeed.link);
    setBusy(true);
    setProblem("");
    try {
      if (item.slot) await sendPhoto(item.slot, wish, photo!);
      else await sendIdea({ kind: isNew ? "fact" : "mistake", about, source: link, text: isNew ? wish : `${item.en} (${LANG_NAMES[lang]} page)\nNow: ${item.value}\nShould be: ${wish}` });
      onSent();
      box.current?.close();
    } catch (error) {
      setProblem(error instanceof Error && error.message === "429" ? t.sendFull : t.didNotWork);
      setBusy(false);
    }
  }

  return (
    <dialog ref={box} className="photo-dialog edit-box" aria-labelledby="edit-title" tabIndex={-1} onClose={(e) => { if (e.target === box.current) onClose(); }}>
      <div className="photo-dialog-head">
        <h2 id="edit-title">{item.label}</h2>
        <Button look="quiet" className="round" aria-label={t.cancel} onClick={() => box.current?.close()}><Icon name="close" /></Button>
      </div>
      <form className="card-form" onSubmit={send} onChange={() => setProblem("")}>
        {item.slot && <PhotoPick photo={photo} onPhoto={setPhoto} onProblem={setProblem} />}
        <label htmlFor="edit-text">{item.slot ? t.sendTexts.photo : isNew ? t.sendTexts.fact : t.editNew}</label>
        <textarea id="edit-text" required rows={3} maxLength={item.slot || isNew ? TEXT.max : LONGEST} value={text} onChange={(e) => setText(e.target.value)} />
        {item.slot ? (
          <label className="apply-adult"><input type="checkbox" required checked={allowed} onChange={(e) => setAllowed(e.target.checked)} />{t.sendAllowed}</label>
        ) : (
          <>
            <label htmlFor="edit-link">{isNew ? t.sendLink : t.sendLinkMaybe}</label>
            <input id="edit-link" type="url" autoComplete="off" required={isNew} maxLength={500} placeholder="https://" value={link} onChange={(e) => setLink(e.target.value)} />
            <p className="muted">{t.sendRules}</p>
          </>
        )}
        <p role="alert" className="account-problem">{problem}</p>
        <Button type="submit" look="pink" disabled={busy}>{t.sendIt}</Button>
      </form>
    </dialog>
  );
}
