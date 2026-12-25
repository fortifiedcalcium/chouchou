"use client";

import { useEffect, useState } from "react";
import { useLang, useWords } from "@/components/lang";
import { Button } from "@/components/ui";
import { convertPhoto } from "@/lib/convert-photo";
import { coverSlot, groupSlot, memberId, memberSlot, type Group } from "@/lib/data";
import { groupsIn } from "@/lib/i18n/names";
import type { Words } from "@/lib/i18n/words";
import type { Size } from "@/lib/photo-rules";
import { cleanIdea, cleanLink, cleanText, KINDS, TEXT, type Kind, type Suggestion } from "@/lib/team-rules";
import { during, patience } from "@/lib/waiting";

const ORDER: Kind[] = ["photo", ...KINDS];
type Idea = Pick<Suggestion, "kind" | "about" | "text" | "source">;
type Ready = { sizes: Record<Size, Blob>; preview: string };

/** What a suggestion can be about inside one group, as [value, label]. */
const placesOf = (g: Group, kind: Kind, t: Words): [string, string][] =>
  kind === "photo"
    ? [[groupSlot(g), t.sendGroup], ...g.members.map((m): [string, string] => [memberSlot(g, m), m.name]), [coverSlot(g), t.cover]]
    : [[g.slug, t.sendGroup], ...g.members.map((m): [string, string] => [memberId(g, m), m.name])];

/** Contributors send photos, facts, mistakes and translations here. The owner looks at each one before it shows. */
export function Contribute({ sent, onIdea, onPhoto }: { sent: Suggestion[]; onIdea: (idea: Idea) => Promise<void>; onPhoto: () => Promise<void> }) {
  const lang = useLang();
  const t = useWords();
  const groups = groupsIn(lang);
  const [kind, setKind] = useState<Kind>("photo");
  const [group, setGroup] = useState("");
  const [place, setPlace] = useState("");
  const [text, setText] = useState("");
  const [link, setLink] = useState("");
  const [allowed, setAllowed] = useState(false);
  const [photo, setPhoto] = useState<Ready>();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [thanks, setThanks] = useState(false);
  const preview = photo?.preview;
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const g = groups.find((x) => x.slug === group);
  const places = g ? placesOf(g, kind, t) : [];
  const nameOf = (about: string) => {
    if (about === "site") return t.sendSite;
    for (const x of groups) for (const k of ["photo", "fact"] as const) {
      const found = placesOf(x, k, t).find(([value]) => value === about);
      if (found) return `${x.name}, ${found[1]}`;
    }
    return about;
  };

  async function choose(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setProblem("");
    try {
      const sizes = await during(convertPhoto(file));
      setPhoto({ sizes, preview: URL.createObjectURL(sizes[480]) });
    } catch {
      setProblem(t.sendBadPhoto);
    }
    setBusy(false);
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const about = group === "site" ? "site" : place;
    if (!cleanText(text)) return setProblem(t.sendNeed.text);
    if (kind === "photo" && !photo) return setProblem(t.sendNeed.photo);
    if (kind !== "photo" && (cleanLink(link) === null || (kind === "fact" && !link.trim()))) return setProblem(t.sendNeed.link);
    setBusy(true);
    setProblem("");
    try {
      if (kind === "photo") {
        const form = new FormData();
        form.set("slot", about);
        form.set("text", text);
        form.set("allowed", allowed ? "yes" : "");
        for (const [size, blob] of Object.entries(photo!.sizes)) form.set(size, blob, `${size}.webp`);
        const response = await during(fetch("/api/team/photo", { method: "POST", body: form, signal: AbortSignal.timeout(60_000) }));
        if (!response.ok) throw new Error(String(response.status));
        await onPhoto();
      } else {
        await during(onIdea(cleanIdea({ kind, about, text, source: link })!));
      }
      setText(""); setLink(""); setPlace(""); setPhoto(undefined); setAllowed(false); setThanks(true);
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
          {ORDER.map((k) => (
            <label key={k} className="animal-pick"><input type="radio" name="kind" value={k} checked={kind === k} onChange={() => { setKind(k); setPlace(""); if (group === "site") setGroup(""); }} />{t.sendKinds[k]}</label>
          ))}
        </fieldset>
        <label htmlFor="send-group">{t.sendAbout}</label>
        <select id="send-group" required value={group} onChange={(e) => { setGroup(e.target.value); setPlace(""); }}>
          <option value="">{t.pickGroup}</option>
          {groups.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}
          {kind !== "photo" && <option value="site">{t.sendSite}</option>}
        </select>
        {g && (
          <select aria-label={t.sendWho} required value={place} onChange={(e) => setPlace(e.target.value)}>
            <option value="">{t.sendWho}</option>
            {places.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        )}
        {kind === "photo" && (
          <div className="photo-drop">
            {photo && <img src={photo.preview} alt="" className="team-photo" />}
            <label className={`btn btn-quiet${busy ? " is-off" : ""}`}>
              {photo ? t.sendOtherPhoto : t.sendChoosePhoto}
              <input type="file" accept="image/*" className="vh" disabled={busy} onChange={(e) => { choose(e.target.files?.[0]); e.target.value = ""; }} />
            </label>
          </div>
        )}
        <label htmlFor="send-text">{t.sendTexts[kind]}</label>
        <textarea id="send-text" required rows={4} maxLength={TEXT.max} value={text} onChange={(e) => setText(e.target.value)} />
        {kind !== "photo" && (
          <>
            <label htmlFor="send-link">{kind === "fact" ? t.sendLink : t.sendLinkMaybe}</label>
            <input id="send-link" type="url" autoComplete="off" required={kind === "fact"} maxLength={500} placeholder="https://" value={link} onChange={(e) => setLink(e.target.value)} />
          </>
        )}
        {kind === "photo" ? <label className="apply-adult"><input type="checkbox" required checked={allowed} onChange={(e) => setAllowed(e.target.checked)} />{t.sendAllowed}</label> : <p className="muted">{t.sendRules}</p>}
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
            <p className="apply-text">{s.text}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
