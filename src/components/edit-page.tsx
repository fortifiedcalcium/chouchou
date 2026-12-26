"use client";

import { createContext, use, useEffect, useRef, useState, type ReactNode } from "react";
import { readChange, writeChange } from "@/lib/changes";
import { LANG_NAMES } from "@/lib/i18n/lang";
import { useOwner } from "@/lib/owner";
import { useAccount } from "@/lib/saved";
import { sendIdea, sendPhoto } from "@/lib/send";
import { cleanLink, cleanText, type Suggestion, type Team } from "@/lib/team-rules";
import { patience } from "@/lib/waiting";
import { Changed } from "./changed";
import { useLang, useWords } from "./lang";
import { PhotoPick, type PickedPhoto } from "./photo-pick";
import { Button, ButtonLink, Icon, type IconName } from "./ui";

/** One thing on the page. `label` is what the reader sees, `en` is what the owner reads. Without a value it is something new, with a slot it is a photo. */
type Sent = Pick<Suggestion, "kind" | "about" | "text">;
type Item = { label: string; en: string; value?: string; slot?: string };
const Editing = createContext<{ open: (item: Item) => void; waiting: Sent[] } | null>(null);
const FACT = "Fact";
const LONGEST = 400;

/** Lets contributors suggest changes on the page itself. The owner gets a way to the page editor. Everyone else sees the page as it always was. Nothing changes until the owner says yes. */
export function EditPage({ about, children }: { about: string; children: ReactNode }) {
  const t = useWords();
  const contributor = useAccount().me?.team === "contributor";
  const owner = useOwner();
  const [on, setOn] = useState(false);
  const [item, setItem] = useState<Item>();
  const [waiting, setWaiting] = useState<Sent[]>([]);
  // What this person sent before shows in its place too. Without it the page can still be edited.
  useEffect(() => {
    if (!contributor || !on) return;
    let live = true;
    fetch("/api/team", { signal: patience() })
      .then((r) => (r.ok ? r.json() : null))
      .then((team: Team | null) => { if (live && team?.role === "contributor") setWaiting(team.sent.filter((s) => s.state === "waiting").reverse()); })
      .catch(() => {});
    return () => { live = false; };
  }, [contributor, on]);
  const editing = contributor && on;
  return (
    <Editing value={editing ? { open: setItem, waiting: waiting.filter((s) => s.kind === "photo" || s.about === about) } : null}>
      {contributor && (
        <div className={on ? "edit-bar is-on" : "edit-bar"}>
          {on && <p>{t.editHint}</p>}
          {on && <ButtonLink look="quiet" href={`${owner ? "/admin" : "/team"}?page=${about}`}>{t.pageWrite}</ButtonLink>}
          <Button look={on ? "pink" : "surface"} onClick={() => setOn(!on)}>{on ? t.editDone : <><Icon name="pencil" />{t.editPage}</>}</Button>
        </div>
      )}
      {owner && !contributor && <div className="edit-bar"><ButtonLink href={`/admin?page=${about}`}><Icon name="pencil" />{t.pageWrite}</ButtonLink></div>}
      {children}
      {editing && item && <EditBox key={item.slot ?? `${item.en}: ${item.value}`} about={about} item={item} onSent={(s) => setWaiting((all) => [...all, s])} onClose={() => setItem(undefined)} />}
    </Editing>
  );
}

/** Puts a pencil beside something while a contributor is editing. */
export function Editable({ children, ...item }: Item & { children?: ReactNode }) {
  const t = useWords();
  const editing = use(Editing);
  const page = LANG_NAMES[useLang()];
  if (!editing) return children;
  const change = editing.waiting.map((s) => (s.kind === "photo" ? null : readChange(s.text))).findLast((c) => c && c.en === item.en && c.page === page && c.old === item.value);
  const waits = item.slot ? editing.waiting.some((s) => s.kind === "photo" && s.about === item.slot) : Boolean(change);
  return (
    <>
      {change ? <Changed old={change.old} now={change.now} t={t} /> : children}
      {waits
        ? <span className="edit-sent">{t.sentStates.waiting}</span>
        : <button type="button" className="edit-pencil" aria-label={t.editThis(item.label)} onClick={() => editing.open(item)}><Icon name="pencil" size={18} /></button>}
    </>
  );
}

/** What is new here and still waiting, then a button to add more. Only while a contributor is editing. */
function Adds({ label, en, many }: { label: string; en: string; many?: boolean }) {
  const t = useWords();
  const editing = use(Editing)!;
  const page = LANG_NAMES[useLang()];
  const added = editing.waiting.map((s) => (s.kind === "photo" ? null : readChange(s.text))).filter((c) => c && !c.old && c.en === en && c.page === page);
  return (
    <>
      {added.map((c, i) => <span key={i}><Changed old="" now={c!.now} t={t} /><span className="edit-sent">{t.sentStates.waiting}</span></span>)}
      {(many || added.length === 0) && <Button look="quiet" className="edit-add" aria-label={t.addThis(label)} onClick={() => editing.open({ label, en })}><Icon name="plus" size={18} />{t.editAdd}</Button>}
    </>
  );
}

/** A detail that has nothing yet. */
export function MissingRow({ label, en }: { label: string; en: string }) {
  return use(Editing) && <div><dt>{label}</dt><dd><Adds label={label} en={en} /></dd></div>;
}

/** A member without a link to their own account yet. */
export function MissingLink({ site, icon }: { site: string; icon: IconName }) {
  return use(Editing) && <div><span className="social-link"><Icon name={icon} size={22} stroke={2.4} />{site}</span> <Adds label={site} en={site} /></div>;
}

/** Room for one more fact under a list of facts. */
export const useEditing = () => use(Editing) !== null;
export const MoreFacts = () => { const t = useWords(); return use(Editing) && <div className="more-facts"><Adds label={t.sendKinds.fact} en={FACT} many /></div>; };

function EditBox({ about, item, onSent, onClose }: { about: string; item: Item; onSent: (sent: Sent) => void; onClose: () => void }) {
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
    if ((item.slot || (isNew && item.en === FACT)) && !cleanText(wish)) return setProblem(t.sendNeed.text);
    if (!item.slot && wish === (item.value ?? "")) return setProblem(t.editSame);
    if (!item.slot && (cleanLink(link) === null || (isNew && !link.trim()))) return setProblem(t.sendNeed.link);
    setBusy(true);
    setProblem("");
    try {
      if (item.slot) {
        await sendPhoto(item.slot, wish, photo!);
        onSent({ kind: "photo", about: item.slot, text: wish });
      } else {
        const idea = { kind: isNew ? "fact" : "mistake", about, text: writeChange({ en: item.en, page: LANG_NAMES[lang], old: item.value ?? "", now: wish }) } as const;
        await sendIdea({ ...idea, source: link });
        onSent(idea);
      }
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
        <label htmlFor="edit-text">{item.slot ? t.sendTexts.photo : isNew && item.en === FACT ? t.sendTexts.fact : t.editNew}</label>
        <textarea id="edit-text" required={isNew || Boolean(item.slot)} rows={3} maxLength={LONGEST} value={text} onChange={(e) => setText(e.target.value)} />
        {item.value !== undefined && !item.slot && (
          <>
            {text.trim() !== item.value && <p className="edit-preview"><Changed old={item.value} now={text} t={t} /></p>}
            {text.trim() && <Button look="quiet" className="edit-add" onClick={() => { setText(""); setProblem(""); }}>{t.editRemove}</Button>}
          </>
        )}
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
