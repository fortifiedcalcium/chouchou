"use client";

import { createContext, use, useEffect, useRef, useState, type ReactNode } from "react";
import { readChange, writeChange } from "@/lib/changes";
import { readBirth } from "@/lib/birth-rules";
import { BIRTHDAY, cleanAccount, FACT, LOCKED, LONGEST_FACT, oneLine, ZODIAC, type FactEdit } from "@/lib/fact-edits";
import { everyone, memberId } from "@/lib/data";
import { LANG_NAMES, type Lang } from "@/lib/i18n/lang";
import { en } from "@/lib/i18n/words/en";
import { pageItems, type Item } from "@/lib/page-details";
import { sendIdea } from "@/lib/send";
import { cleanLink, cleanText, type Suggestion } from "@/lib/team-rules";
import { useEdits } from "@/lib/use-edits";
import { during, patience } from "@/lib/waiting";
import { Changed } from "./changed";
import { useLang, useWords, useWordsOf } from "./lang";
import { Button, Icon } from "./ui";

/** Where changes go: from a contributor to the owner, or from the owner straight to the site with their key. */
export type FactsDesk = { by: "contributor"; sent: Suggestion[]; onSent: () => void } | { by: "owner"; headers: Record<string, string> };
type Sent = Pick<Suggestion, "kind" | "about" | "text">;
/** `label` is what the writer sees, `en` is what the owner reads. Without a value it is something new. */
const Editing = createContext<{ open: (item: Item) => void; owner: boolean; page: string; waiting: Sent[] }>({ open: () => {}, owner: false, page: "", waiting: [] });

const bornFrom = (iso: string) => { const [year, month, day] = iso.split("-").map(Number); return { year, month, day }; };

/** What is on a page already, in the language `lang`, so nobody writes it twice. Each has a pencil, and Add where something is missing. A contributor's change waits for the owner, the owner's shows at once. */
export default function PageFacts({ about, lang, desk }: { about: string; lang: Lang; desk: FactsDesk }) {
  const t = useWords();
  const uiLang = useLang();
  const its = useWordsOf(lang);
  const owner = desk.by === "owner";
  const [item, setItem] = useState<Item>();
  const [saved, setSaved] = useState<FactEdit[]>();
  const [done, setDone] = useState("");
  const live = useEdits(about.split("/")[0]);
  const { rows, facts } = pageItems(lang, its, about, saved ?? live);
  const labels = new Map(pageItems(uiLang, t, about, []).rows.map((r) => [r.en, r.label]));

  // What visitors get can be a minute old. The owner works on what is there now.
  const headers = owner ? desk.headers : undefined;
  useEffect(() => {
    if (!headers) return;
    let here = true;
    fetch(`/api/admin/facts?group=${about.split("/")[0]}`, { headers, signal: patience() }).then((r) => (r.ok ? r.json() : undefined)).then((e) => here && setSaved(e), () => {});
    return () => { here = false; };
  }, [about, headers]);

  return (
    <Editing value={{ open: (x) => { setDone(""); setItem(x); }, owner, page: LANG_NAMES[lang], waiting: owner ? [] : desk.sent.filter((s) => s.state === "waiting" && s.about === about).reverse() }}>
      <details open className="admin-group page-facts">
        <summary><h3>{t.pageFacts}</h3></summary>
        <p className="muted">{owner ? "Tap a pencil to change something, or Add to put in something new. It goes on the site when you save it, in the language picked above. A birthday takes up to an hour, and the zodiac sign follows it. For a YouTube name, ask Claude." : t.editHint}</p>
        <dl>{rows.filter((row) => row.value || row.en !== ZODIAC).map((row) => <div key={row.en}><dt>{labels.get(row.en) ?? row.label}</dt><dd>{row.value ? <Editable {...row} label={labels.get(row.en) ?? row.label} value={row.value}>{row.value}</Editable> : <Adds label={labels.get(row.en) ?? row.label} en={row.en} />}</dd></div>)}</dl>
        <ul>{facts.map((fact) => <li key={fact}><Editable label={t.sendKinds.fact} en={FACT} value={fact}>{fact}</Editable></li>)}</ul>
        <div className="more-facts"><Adds label={t.sendKinds.fact} en={FACT} many /></div>
        {owner && <p role="status">{done}</p>}
      </details>
      {item && <EditBox key={`${item.en}: ${item.value}`} about={about} lang={lang} item={item} desk={desk} onSaved={(edits) => { setSaved(edits); setDone(item.en === BIRTHDAY ? "Saved. The birthday shows everywhere within about an hour." : "Saved. Visitors see it within about a minute."); }} onClose={() => setItem(undefined)} />}
    </Editing>
  );
}

function Editable({ children, ...item }: Item & { children: ReactNode }) {
  const t = useWords();
  const editing = use(Editing);
  const change = editing.waiting.map((s) => readChange(s.text)).findLast((c) => c && c.en === item.en && c.page === editing.page && c.old === item.value);
  return (
    <>
      {change ? <Changed old={change.old} now={change.now} t={t} /> : children}
      {change
        ? <span className="edit-sent">{t.sentStates.waiting}</span>
        : item.en !== ZODIAC && !(editing.owner && LOCKED.includes(item.en)) && <button type="button" className="edit-pencil" aria-label={t.editThis(item.label)} onClick={() => editing.open(item)}><Icon name="pencil" size={18} /></button>}
    </>
  );
}

/** What is new here and still waiting, then a button to add more. */
function Adds({ label, en, many }: { label: string; en: string; many?: boolean }) {
  const t = useWords();
  const editing = use(Editing);
  const added = editing.waiting.map((s) => readChange(s.text)).filter((c) => c && !c.old && c.en === en && c.page === editing.page);
  return (
    <>
      {added.map((c, i) => <span key={i}><Changed old="" now={c!.now} t={t} /><span className="edit-sent">{t.sentStates.waiting}</span></span>)}
      {(many || added.length === 0) && <Button look="quiet" className="edit-add" aria-label={t.addThis(label)} onClick={() => editing.open({ label, en })}><Icon name="plus" size={18} />{t.editAdd}</Button>}
    </>
  );
}

function EditBox({ about, lang, item, desk, onSaved, onClose }: { about: string; lang: Lang; item: Item; desk: FactsDesk; onSaved: (edits: FactEdit[]) => void; onClose: () => void }) {
  const t = useWords();
  const owner = desk.by === "owner";
  const box = useRef<HTMLDialogElement>(null);
  const isNew = item.value === undefined;
  const isBirthday = item.en === BIRTHDAY;
  const [text, setText] = useState(() => {
    if (!isBirthday) return item.value ?? "";
    const born = everyone.find(({ group, member }) => memberId(group, member) === about)?.member.born;
    return born ? [born.year, born.month, born.day].map((n) => String(n).padStart(2, "0")).join("-") : "";
  });
  const [first] = useState(text);
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  // The focus goes to the box itself, so nothing opens with an outline around it.
  useEffect(() => { box.current?.showModal(); box.current?.focus(); }, []);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const wish = isBirthday && text ? en.date(bornFrom(text)) : text.trim();
    if (isBirthday && !readBirth(wish)) return setProblem(t.sendNeed.text);
    if (isNew && (item.en === FACT ? !cleanText(wish) : !wish)) return setProblem(t.sendNeed.text);
    if (isBirthday ? text === first : oneLine(wish) === oneLine(item.value ?? "")) return setProblem(t.editSame);
    if (owner && wish && ["Instagram", "TikTok"].includes(item.en) && !cleanAccount(item.en, wish)) return setProblem(`That is not an ${item.en} name. It looks like @name.`);
    if (cleanLink(link) === null || (!owner && isNew && !link.trim())) return setProblem(t.sendNeed.link);
    setBusy(true);
    setProblem("");
    try {
      if (desk.by === "owner") {
        const response = await during(fetch("/api/admin/facts", { method: "POST", signal: patience(), headers: { ...desk.headers, "Content-Type": "application/json" }, body: JSON.stringify({ about, lang, en: item.en, old: item.value ?? "", now: wish }) }));
        const answer = await response.json().catch(() => ({}));
        if (!response.ok) { setProblem(answer.error ?? t.didNotWork); return setBusy(false); }
        onSaved(answer);
        return box.current?.close();
      }
      const idea = { kind: isNew ? "fact" : "mistake", about, text: writeChange({ en: item.en, page: LANG_NAMES[lang], old: item.value ?? "", now: wish }) } as const;
      await sendIdea({ ...idea, source: link });
      desk.onSent();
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
        {isBirthday
          ? <input id="edit-text" type="date" required min="1981-01-01" max="2019-12-31" value={text} onChange={(e) => setText(e.target.value)} />
          : <textarea id="edit-text" required={isNew} rows={3} maxLength={LONGEST_FACT} value={text} onChange={(e) => setText(e.target.value)} />}
        {!isBirthday && item.value !== undefined && (
          <>
            {text.trim() !== item.value && <p className="edit-preview"><Changed old={item.value} now={text} t={t} /></p>}
            {text.trim() && <Button look="quiet" className="edit-add" onClick={() => { setText(""); setProblem(""); }}>{t.editRemove}</Button>}
          </>
        )}
        {!owner && <label htmlFor="edit-link">{isNew ? t.sendLink : t.sendLinkMaybe}</label>}
        {!owner && <input id="edit-link" type="url" autoComplete="off" required={isNew} maxLength={500} placeholder="https://" value={link} onChange={(e) => setLink(e.target.value)} />}
        <p className="muted">{t.sendRules}</p>
        <p role="alert" className="account-problem">{problem}</p>
        <Button type="submit" look="pink" disabled={busy}>{owner ? "Save to the site" : t.sendIt}</Button>
      </form>
    </dialog>
  );
}
