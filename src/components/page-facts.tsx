"use client";

import { createContext, use, useEffect, useRef, useState, type ReactNode } from "react";
import { Changed } from "./changed";
import { useLang, useWords } from "./lang";
import { Button, Icon } from "./ui";
import { readChange, writeChange } from "@/lib/changes";
import { memberId } from "@/lib/data";
import { factsAboutGroup, factsAboutMember } from "@/lib/facts";
import { LANG_NAMES } from "@/lib/i18n/lang";
import { findGroupIn } from "@/lib/i18n/names";
import { memberRows } from "@/lib/page-details";
import { sendIdea } from "@/lib/send";
import { socialRows } from "@/lib/social";
import { cleanLink, cleanText, type Suggestion } from "@/lib/team-rules";

/** `label` is what the writer sees, `en` is what the owner reads. Without a value it is something new. */
type Sent = Pick<Suggestion, "kind" | "about" | "text">;
type Item = { label: string; en: string; value?: string };
const Editing = createContext<{ open: (item: Item) => void; can: boolean; waiting: Sent[] }>({ open: () => {}, can: false, waiting: [] });
const FACT = "Fact";
const LONGEST = 400;

/** How a contributor sends changes. The owner has none, and only reads. */
export type FactsDesk = { sent: Suggestion[]; onSent: () => void };

/** What is on a page already, so nobody writes it twice. Contributors get a pencil for each, and Add where something is missing. Every change goes to the owner on its own. It is loaded only here, because it brings the facts in every language. */
export default function PageFacts({ about, desk }: { about: string; desk?: FactsDesk }) {
  const lang = useLang();
  const t = useWords();
  const [item, setItem] = useState<Item>();
  const group = findGroupIn(lang, about.split("/")[0]);
  if (!group) return null;
  const m = group.members.find((x) => memberId(group, x) === about);
  const social = m ? socialRows(about) : [];
  const rows: Item[] = m
    ? [
        { label: t.positions, en: "Positions", value: t.listed(m.positions) }, ...memberRows(lang, t, group, m),
        ...social.map(({ site, shown }) => ({ label: site, en: site, value: shown })), ...(social.length ? [] : [{ label: "Instagram", en: "Instagram" }]),
      ]
    : [{ label: t.about, en: "About", value: group.about }, { label: t.latestRelease, en: "Latest release", value: group.release.title }, { label: t.albumKind, en: "Kind of release", value: group.release.detail }];
  const facts = m ? factsAboutMember(lang, group, m)?.facts ?? [] : factsAboutGroup(lang, group);
  return (
    <Editing value={{ open: setItem, can: Boolean(desk), waiting: (desk?.sent ?? []).filter((s) => s.state === "waiting" && s.about === about).reverse() }}>
      <details open className="admin-group page-facts">
        <summary><h3>{t.pageFacts}</h3></summary>
        <p className="muted">{desk ? t.editHint : "Visitors see this already. What you write below is added to it, and replaces nothing here."}</p>
        <dl>{rows.filter((row) => desk || row.value).map((row) => <div key={row.en}><dt>{row.label}</dt><dd>{row.value ? <Editable {...row} value={row.value}>{row.value}</Editable> : <Adds label={row.label} en={row.en} />}</dd></div>)}</dl>
        <ul>{facts.map((fact) => <li key={fact}><Editable label={t.sendKinds.fact} en={FACT} value={fact}>{fact}</Editable></li>)}</ul>
        {desk && <div className="more-facts"><Adds label={t.sendKinds.fact} en={FACT} many /></div>}
      </details>
      {item && desk && <EditBox key={`${item.en}: ${item.value}`} about={about} item={item} onSent={desk.onSent} onClose={() => setItem(undefined)} />}
    </Editing>
  );
}

function Editable({ children, ...item }: Item & { children: ReactNode }) {
  const t = useWords();
  const editing = use(Editing);
  const page = LANG_NAMES[useLang()];
  const change = editing.waiting.map((s) => readChange(s.text)).findLast((c) => c && c.en === item.en && c.page === page && c.old === item.value);
  return (
    <>
      {change ? <Changed old={change.old} now={change.now} t={t} /> : children}
      {change
        ? <span className="edit-sent">{t.sentStates.waiting}</span>
        : editing.can && <button type="button" className="edit-pencil" aria-label={t.editThis(item.label)} onClick={() => editing.open(item)}><Icon name="pencil" size={18} /></button>}
    </>
  );
}

/** What is new here and still waiting, then a button to add more. */
function Adds({ label, en, many }: { label: string; en: string; many?: boolean }) {
  const t = useWords();
  const editing = use(Editing);
  const page = LANG_NAMES[useLang()];
  const added = editing.waiting.map((s) => readChange(s.text)).filter((c) => c && !c.old && c.en === en && c.page === page);
  return (
    <>
      {added.map((c, i) => <span key={i}><Changed old="" now={c!.now} t={t} /><span className="edit-sent">{t.sentStates.waiting}</span></span>)}
      {(many || added.length === 0) && <Button look="quiet" className="edit-add" aria-label={t.addThis(label)} onClick={() => editing.open({ label, en })}><Icon name="plus" size={18} />{t.editAdd}</Button>}
    </>
  );
}

function EditBox({ about, item, onSent, onClose }: { about: string; item: Item; onSent: () => void; onClose: () => void }) {
  const t = useWords();
  const lang = useLang();
  const box = useRef<HTMLDialogElement>(null);
  const isNew = item.value === undefined;
  const [text, setText] = useState(item.value ?? "");
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  // The focus goes to the box itself, so nothing opens with an outline around it.
  useEffect(() => { box.current?.showModal(); box.current?.focus(); }, []);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const wish = text.trim();
    if (isNew && item.en === FACT && !cleanText(wish)) return setProblem(t.sendNeed.text);
    if (wish === (item.value ?? "")) return setProblem(t.editSame);
    if (cleanLink(link) === null || (isNew && !link.trim())) return setProblem(t.sendNeed.link);
    setBusy(true);
    setProblem("");
    try {
      const idea = { kind: isNew ? "fact" : "mistake", about, text: writeChange({ en: item.en, page: LANG_NAMES[lang], old: item.value ?? "", now: wish }) } as const;
      await sendIdea({ ...idea, source: link });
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
        <label htmlFor="edit-text">{isNew && item.en === FACT ? t.sendTexts.fact : t.editNew}</label>
        <textarea id="edit-text" required={isNew} rows={3} maxLength={LONGEST} value={text} onChange={(e) => setText(e.target.value)} />
        {item.value !== undefined && (
          <>
            {text.trim() !== item.value && <p className="edit-preview"><Changed old={item.value} now={text} t={t} /></p>}
            {text.trim() && <Button look="quiet" className="edit-add" onClick={() => { setText(""); setProblem(""); }}>{t.editRemove}</Button>}
          </>
        )}
        <label htmlFor="edit-link">{isNew ? t.sendLink : t.sendLinkMaybe}</label>
        <input id="edit-link" type="url" autoComplete="off" required={isNew} maxLength={500} placeholder="https://" value={link} onChange={(e) => setLink(e.target.value)} />
        <p className="muted">{t.sendRules}</p>
        <p role="alert" className="account-problem">{problem}</p>
        <Button type="submit" look="pink" disabled={busy}>{t.sendIt}</Button>
      </form>
    </dialog>
  );
}
