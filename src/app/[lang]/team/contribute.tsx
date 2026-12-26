"use client";

import { useState } from "react";
import { SentText } from "@/components/changed";
import { useLang, useWords } from "@/components/lang";
import { Button } from "@/components/ui";
import { coverSlot, groupSlot, memberId, memberSlot } from "@/lib/data";
import { groupsIn } from "@/lib/i18n/names";
import { cleanIdea, cleanLink, cleanText, TEXT, type Suggestion } from "@/lib/team-rules";
import { during } from "@/lib/waiting";

const FIXES = ["mistake", "translation"] as const;
type Idea = Pick<Suggestion, "kind" | "about" | "text" | "source">;

/** Mistakes and translations outside the group and member pages, and everything this person sent. The owner looks at each one before it shows. */
export function Contribute({ sent, onIdea }: { sent: Suggestion[]; onIdea: (idea: Idea) => Promise<void> }) {
  const lang = useLang();
  const t = useWords();
  const [kind, setKind] = useState<(typeof FIXES)[number]>("mistake");
  const [text, setText] = useState("");
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [thanks, setThanks] = useState(false);

  const nameOf = (about: string) => {
    for (const g of groupsIn(lang)) {
      if ([g.slug, groupSlot(g), coverSlot(g)].includes(about)) return g.name;
      const m = g.members.find((x) => about === memberId(g, x) || about === memberSlot(g, x));
      if (m) return `${g.name}, ${m.name}`;
    }
    return t.sendSite;
  };

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!cleanText(text)) return setProblem(t.sendNeed.text);
    if (cleanLink(link) === null) return setProblem(t.sendNeed.link);
    setBusy(true);
    setProblem("");
    try {
      await during(onIdea(cleanIdea({ kind, about: "site", text, source: link })!));
      setText(""); setLink(""); setThanks(true);
    } catch (error) {
      setProblem(error instanceof Error && error.message === "429" ? t.sendFull : t.didNotWork);
    }
    setBusy(false);
  }

  return (
    <>
      <p>{t.sendIntro}</p>
      <form className="card-form apply-form" onSubmit={send} onChange={() => { setProblem(""); setThanks(false); }}>
        <fieldset className="apply-wide">
          <legend>{t.sendKind}</legend>
          {FIXES.map((k) => <label key={k} className="animal-pick"><input type="radio" name="kind" value={k} checked={kind === k} onChange={() => setKind(k)} />{t.sendKinds[k]}</label>)}
        </fieldset>
        <label htmlFor="send-text">{t.sendTexts[kind]}</label>
        <textarea id="send-text" required rows={4} maxLength={TEXT.max} value={text} onChange={(e) => setText(e.target.value)} />
        <label htmlFor="send-link">{t.sendLinkMaybe}</label>
        <input id="send-link" type="url" autoComplete="off" maxLength={500} placeholder="https://" value={link} onChange={(e) => setLink(e.target.value)} />
        <p role="alert" className="account-problem">{problem}</p>
        <Button type="submit" look="pink" disabled={busy}>{t.sendIt}</Button>
        <p role="status">{thanks ? t.sendThanks : ""}</p>
      </form>
      <h2 className="subtitle">{t.sentTitle}</h2>
      {sent.length === 0 && <p className="muted">{t.sentNone}</p>}
      <ul className="applicants">
        {sent.map((s) => (
          <li key={s.id} className="admin-group">
            <h3>{nameOf(s.about)}</h3>
            <p className="muted">{t.sendKinds[s.kind]} · {t.sentStates[s.state]}</p>
            <SentText text={s.text} t={t} />
          </li>
        ))}
      </ul>
    </>
  );
}
