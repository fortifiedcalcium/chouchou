"use client";

import { useEffect, useState } from "react";
import { Link, useLang, useWords } from "@/components/lang";
import { Mascot } from "@/components/mascot";
import { Button, ButtonLink } from "@/components/ui";
import { cleanAdoption, type Adoption } from "@/lib/adopt-rules";
import { APPLICATIONS_OPEN, cleanApplication, HELPS, ROLES, WHY, type Application } from "@/lib/apply-rules";
import { groups } from "@/lib/data";
import { inLang, LANG_NAMES, LANGS } from "@/lib/i18n/lang";
import { signIn, useAccount, useWaitForAccount } from "@/lib/saved";
import { useKeepers } from "@/lib/use-keepers";
import { during, patience, useWait } from "@/lib/waiting";

type Wish = Pick<Adoption, "group" | "credit">;
type Answer = { application: Application | null; adoption: Adoption | null };
const nameOf = (slug: string) => groups.find((g) => g.slug === slug)!.name;

async function ask(method: string, body?: object) {
  const response = await fetch("/api/apply", { method, signal: patience(), ...(body && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }) });
  if (!response.ok) throw new Error(String(response.status));
  return (await response.json()) as Partial<Answer>;
}

/** Fans apply to help run Chouchou. One application each, and they can change it or take it back. */
export function Apply() {
  const lang = useLang();
  const t = useWords();
  const { me } = useAccount();
  const [sent, setSent] = useState<Application | null>(); // Undefined while loading.
  const [adoption, setAdoption] = useState<Adoption | null>(null);
  const [wish, setWish] = useState<Wish>({ group: "", credit: false });
  const [failed, setFailed] = useState(false);
  const [turn, setTurn] = useState(0);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const email = me?.user?.email;

  // A group page leads here with its group picked.
  useEffect(() => {
    const picked = cleanAdoption({ group: new URLSearchParams(window.location.search).get("group") });
    if (picked) setWish((w) => ({ ...w, group: picked.group }));
  }, []);
  function keep(a: Partial<Answer>) {
    if (a.application !== undefined) setSent(a.application);
    if (a.adoption === undefined) return;
    setAdoption(a.adoption);
    if (a.adoption) setWish({ group: a.adoption.group, credit: a.adoption.credit });
  }
  useEffect(() => {
    if (!email) return;
    let live = true;
    ask("GET").then((a) => live && keep(a), () => live && setFailed(true));
    return () => { live = false; };
  }, [email, turn]);
  useWaitForAccount();
  useWait(!email || sent !== undefined ? "done" : failed ? "failed" : "loading", () => { setFailed(false); setTurn((n) => n + 1); });

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setProblem("");
    try {
      await during(action());
    } catch (e) {
      setProblem(e instanceof Error && e.message === "409" ? t.adoptGone : t.didNotWork);
    }
    setBusy(false);
  }

  if (me && email && !me.team && sent !== undefined && APPLICATIONS_OPEN && (!sent || editing)) {
    return (
      <div className="account">
        <h1 className="title">{t.apply}</h1>
        <p>{t.applyWhy}</p>
        <Form first={sent} email={email} busy={busy} problem={problem} setProblem={setProblem} wish={wish} setWish={setWish}
          onSend={(a) => run(async () => { keep(await ask("POST", { ...a, adoption: wish.group ? wish : null, adult: true })); setEditing(false); window.scrollTo(0, 0); })}
          onCancel={sent ? () => { setProblem(""); setEditing(false); } : undefined} />
      </div>
    );
  }
  const helper = me?.team === "contributor" && sent !== undefined;
  const send = (adoption: Wish | null) => run(async () => keep(await ask("PUT", { adoption })));
  return (
    <div className="account" aria-busy={!me || (Boolean(email) && sent === undefined)}>
      <Mascot size={150} />
      <h1 className="title">{me?.team ? t.teamIn : sent ? t.applySent : t.apply}</h1>
      <p>{me?.team ? t.teamInHint : sent ? t.applySentHint(email!) : APPLICATIONS_OPEN ? t.applyWhy : t.applyClosed}</p>
      <p role="alert" className="account-problem">{problem}</p>
      {me && !me.user && APPLICATIONS_OPEN && (
        <>
          <GroupPicks wish={wish} setWish={setWish} />
          <p>{me.login ? t.applySignIn : t.signInNotReady}</p>
          {me.login && <Button look="pink" disabled={busy} onClick={() => run(() => signIn(inLang(lang, `/apply${wish.group && `?group=${wish.group}`}`)))}>{wish.group ? t.keeperGo(nameOf(wish.group)) : t.signInGoogle}</Button>}
        </>
      )}
      {me?.team && <ButtonLink look="pink" href="/team">{t.tools[me.team]}</ButtonLink>}
      {adoption && (sent || helper) && <p><b>{(adoption.yes ? t.adoptYes : t.adoptAsked)(nameOf(adoption.group))}</b></p>}
      {helper && adoption && (
        <>
          <Credit wish={{ group: adoption.group, credit: adoption.credit }} setWish={send} busy={busy} />
          <Button disabled={busy} onClick={() => send(null)}>{t.adoptStop(nameOf(adoption.group))}</Button>
        </>
      )}
      {helper && !adoption && APPLICATIONS_OPEN && (
        <>
          <GroupPicks wish={wish} setWish={setWish} />
          {wish.group && <><Credit wish={wish} setWish={setWish} /><Button look="pink" disabled={busy} onClick={() => send(wish)}>{t.keeperGo(nameOf(wish.group))}</Button></>}
        </>
      )}
      {sent && !me?.team && (
        <>
          <p className="apply-text">{sent.why}</p>
          <div className="row">
            {APPLICATIONS_OPEN && <Button look="pink" disabled={busy} onClick={() => setEditing(true)}>{t.applyChange}</Button>}
            <Button disabled={busy} onClick={() => run(async () => keep(await ask("DELETE")))}>{t.applyTakeBack}</Button>
          </div>
        </>
      )}
    </div>
  );
}

/** Every group as a card, with who looks after it. Groups that are taken cannot be picked. */
function GroupPicks({ wish, setWish }: { wish: Wish; setWish: (w: Wish) => void }) {
  const t = useWords();
  const keepers = useKeepers();
  return (
    <fieldset className="group-picks">
      <legend><b>{t.adopt}</b><span>{t.adoptHint}</span></legend>
      {groups.map(({ slug, name }) => {
        const fan = keepers?.[slug];
        const taken = Boolean(keepers && slug in keepers);
        return (
          <label key={slug} className="animal-pick"><input type="radio" name="group" value={slug} disabled={taken} checked={wish.group === slug} onChange={() => setWish({ ...wish, group: slug })} /><b>{name}</b><span>{fan ? t.adoptWith(fan.nickname) : taken ? t.adoptTaken : t.adoptOpen}</span></label>
        );
      })}
      <label className="animal-pick is-any"><input type="radio" name="group" value="" checked={!wish.group} onChange={() => setWish({ ...wish, group: "" })} />{t.adoptAny}</label>
    </fieldset>
  );
}

function Credit({ wish, setWish, busy }: { wish: Wish; setWish: (w: Wish) => void; busy?: boolean }) {
  const t = useWords();
  return (
    <div className="credit">
      <label className="apply-adult"><input type="checkbox" disabled={busy} aria-describedby="credit-hint" checked={wish.credit} onChange={(e) => setWish({ ...wish, credit: e.target.checked })} />{t.adoptCredit}</label>
      <p id="credit-hint" className="muted">{t.adoptCreditHint}</p>
    </div>
  );
}

function Form({ first, email, busy, problem, setProblem, wish, setWish, onSend, onCancel }: {
  first: Application | null; email: string; busy: boolean; problem: string; setProblem: (p: string) => void; wish: Wish; setWish: (w: Wish) => void; onSend: (a: Application) => void; onCancel?: () => void;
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
      {a.role === "contributor" && <GroupPicks wish={wish} setWish={setWish} />}
      {a.role === "contributor" && wish.group && <Credit wish={wish} setWish={setWish} />}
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
