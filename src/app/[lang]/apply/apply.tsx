"use client";

import { useEffect, useState } from "react";
import { Link, useLang, useWords } from "@/components/lang";
import { Mascot } from "@/components/mascot";
import { Button, ButtonLink } from "@/components/ui";
import { APPLICATIONS_OPEN, cleanApplication, HELPS, ROLES, WHY, type Application } from "@/lib/apply-rules";
import { inLang, LANG_NAMES, LANGS } from "@/lib/i18n/lang";
import { signIn, useAccount, useWaitForAccount } from "@/lib/saved";
import { during, patience, useWait } from "@/lib/waiting";

type Answer = { application: Application | null };

async function ask(method: string, body?: object) {
  const response = await fetch("/api/apply", { method, signal: patience(), ...(body && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }) });
  if (!response.ok) throw new Error(String(response.status));
  return ((await response.json()) as Answer).application;
}

/** Fans apply to help run Chouchou. One application each, and they can change it or take it back. */
export function Apply() {
  const lang = useLang();
  const t = useWords();
  const { me } = useAccount();
  const [sent, setSent] = useState<Application | null>(); // Undefined while loading.
  const [failed, setFailed] = useState(false);
  const [turn, setTurn] = useState(0);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const email = me?.user?.email;

  useEffect(() => {
    if (!email) return;
    let live = true;
    ask("GET").then((a) => live && setSent(a), () => live && setFailed(true));
    return () => { live = false; };
  }, [email, turn]);
  useWaitForAccount();
  useWait(!email || sent !== undefined ? "done" : failed ? "failed" : "loading", () => { setFailed(false); setTurn((n) => n + 1); });

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setProblem("");
    try {
      await during(action());
    } catch {
      setProblem(t.didNotWork);
    }
    setBusy(false);
  }

  if (me && email && !me.team && sent !== undefined && APPLICATIONS_OPEN && (!sent || editing)) {
    return (
      <div className="account">
        <h1 className="title">{t.apply}</h1>
        <p>{t.applyWhy}</p>
        <Form first={sent} email={email} busy={busy} problem={problem} setProblem={setProblem}
          onSend={(a) => run(async () => { setSent(await ask("POST", { ...a, adult: true })); setEditing(false); window.scrollTo(0, 0); })}
          onCancel={sent ? () => { setProblem(""); setEditing(false); } : undefined} />
      </div>
    );
  }
  return (
    <div className="account" aria-busy={!me || (Boolean(email) && sent === undefined)}>
      <Mascot size={150} />
      <h1 className="title">{me?.team ? t.teamIn : sent ? t.applySent : t.apply}</h1>
      <p>{me?.team ? t.teamInHint : sent ? t.applySentHint(email!) : APPLICATIONS_OPEN ? t.applyWhy : t.applyClosed}</p>
      <p role="alert" className="account-problem">{problem}</p>
      {me && !me.user && APPLICATIONS_OPEN && (
        <>
          <p>{me.login ? t.applySignIn : t.signInNotReady}</p>
          {me.login && <Button look="pink" disabled={busy} onClick={() => run(() => signIn(inLang(lang, "/apply")))}>{t.signInGoogle}</Button>}
        </>
      )}
      {me?.team && <ButtonLink look="pink" href="/team">{t.tools[me.team]}</ButtonLink>}
      {sent && (
        <>
          <p className="apply-text">{sent.why}</p>
          <div className="row">
            {APPLICATIONS_OPEN && !me?.team && <Button look="pink" disabled={busy} onClick={() => setEditing(true)}>{t.applyChange}</Button>}
            <Button disabled={busy} onClick={() => run(async () => setSent(await ask("DELETE")))}>{t.applyTakeBack}</Button>
          </div>
        </>
      )}
    </div>
  );
}

function Form({ first, email, busy, problem, setProblem, onSend, onCancel }: {
  first: Application | null; email: string; busy: boolean; problem: string; setProblem: (p: string) => void; onSend: (a: Application) => void; onCancel?: () => void;
}) {
  const lang = useLang();
  const t = useWords();
  const [a, setA] = useState<Application>(first ?? { role: "contributor", helps: [], languages: [lang], why: "" });
  const [adult, setAdult] = useState(Boolean(first));
  const flip = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  const count = a.why.trim().length;

  function send(e: React.FormEvent) {
    e.preventDefault();
    const ready = cleanApplication(a);
    if (!ready) return setProblem(a.role === "contributor" && !a.helps.length ? t.applyNeed.helps : !a.languages.length ? t.applyNeed.languages : t.applyNeed.why);
    onSend(ready);
  }

  return (
    <form className="card-form apply-form" onSubmit={send} onChange={() => problem && setProblem("")}>
      <fieldset className="apply-wide">
        <legend>{t.applyRole}</legend>
        {ROLES.map((r) => (
          <label key={r} className="animal-pick"><input type="radio" name="role" value={r} checked={a.role === r} onChange={() => setA({ ...a, role: r })} /><b>{t.roles[r][0]}</b><span>{t.roles[r][1]}</span></label>
        ))}
      </fieldset>
      {a.role === "contributor" && (
        <fieldset className="apply-wide">
          <legend>{t.applyHelps}</legend>
          {HELPS.map((h) => (
            <label key={h} className="animal-pick"><input type="checkbox" value={h} checked={a.helps.includes(h)} onChange={() => setA({ ...a, helps: flip(a.helps, h) })} />{t.helps[h]}</label>
          ))}
        </fieldset>
      )}
      <fieldset className="pick-wears">
        <legend>{t.applyLanguages}</legend>
        {LANGS.map((l) => (
          <label key={l} lang={l} className="animal-pick"><input type="checkbox" value={l} checked={a.languages.includes(l)} onChange={() => setA({ ...a, languages: flip(a.languages, l) })} />{LANG_NAMES[l]}</label>
        ))}
      </fieldset>
      <label htmlFor="why">{t.applyText}</label>
      <textarea id="why" required rows={5} maxLength={WHY.max} aria-describedby="why-hint why-count" value={a.why} onChange={(e) => setA({ ...a, why: e.target.value })} />
      <p id="why-count" className="muted">{count} / {WHY.max}</p>
      <p id="why-hint" className="muted">{t.applyTextHint}</p>
      <label className="apply-adult"><input type="checkbox" required checked={adult} onChange={(e) => setAdult(e.target.checked)} />{t.applyAdult}</label>
      <p className="muted">{t.applyEmail(email)} <Link href="/privacy">{t.howWeHandle}</Link></p>
      <p role="alert" className="account-problem">{problem}</p>
      <div className="row">
        <Button type="submit" look="pink" disabled={busy}>{first ? t.save : t.applySend}</Button>
        {onCancel && <Button disabled={busy} onClick={onCancel}>{t.cancel}</Button>}
      </div>
    </form>
  );
}
