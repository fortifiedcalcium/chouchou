"use client";

import { lazy, Suspense, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { memberId } from "@/lib/data";
import { LANG_NAMES, LANGS, type Lang } from "@/lib/i18n/lang";
import { stayStill } from "@/lib/feel";
import { groupsIn } from "@/lib/i18n/names";
import { ALBUM_KINDS, albumSlot, EMPTY, isAbout, LIMITS, mainSlot, newAlbum, newPhotos, pageProblem, releaseSlot, type Album, type DraftRow, type PageContent, type PageWork } from "@/lib/page-rules";
import type { Size } from "@/lib/photo-rules";
import { during, patience } from "@/lib/waiting";
import { useAsk } from "./ask-first";
import { useLang, useWords } from "./lang";
import type { FactsDesk } from "./page-facts";
import { byYear, PageView } from "./page-view";
import { DraftPhoto, Photo, refreshPhotos } from "./photo";
import { PhotoPick, type PickedPhoto } from "./photo-pick";
import { TextEditor } from "./text-editor";
import { Button, Icon } from "./ui";

// Loaded only with the editor, because it brings the facts in every language.
const PageFacts = lazy(() => import("./page-facts"));

/** Where the editor saves: the owner's address with the key, or a contributor's own. */
export type Desk = { by: "owner" | "contributor"; where: string; headers?: Record<string, string> };

async function ask<T>(desk: Desk, query: string, body?: object | FormData): Promise<T> {
  const form = body instanceof FormData;
  const response = await fetch(`${desk.where}${query}`, {
    signal: form ? AbortSignal.timeout(60_000) : patience(),
    headers: { ...desk.headers, ...(body && !form && { "Content-Type": "application/json" }) },
    ...(body && { method: "POST", body: form ? body : JSON.stringify(body) }),
  });
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

const askedFor = () => { const page = new URLSearchParams(window.location.search).get("page"); return isAbout(page) ? page : ""; };
const slugOf = (about: string) => about.split("/")[0];

// Where there is room, the preview stays beside the form. It is wide enough at the same width as `.page-work.is-split` in globals.css.
const WIDE = "(min-width: 1100px)";
const useWide = () => useSyncExternalStore((tell) => { const m = window.matchMedia(WIDE); m.addEventListener("change", tell); return () => m.removeEventListener("change", tell); }, () => window.matchMedia(WIDE).matches, () => false);

// Outside the editor, so it runs once when the preview opens and not while someone types.
const showBox = (box: HTMLElement | null) => box?.scrollIntoView({ block: "start" });

/** Write a text, choose photos and list albums for a group or a member. `facts` is where changes to what is on the page already go. A draft first, on the site only when it is ready. */
export function PageEditor({ desk, facts, children }: { desk: Desk; facts: FactsDesk; children?: ReactNode }) {
  const lang = useLang();
  const t = useWords();
  const groups = groupsIn(lang);
  const [about, setAbout] = useState(askedFor);
  const [group, setGroup] = useState(() => slugOf(askedFor()));
  const [drafts, setDrafts] = useState<DraftRow[]>([]);
  const [turn, setTurn] = useState(0);
  const dirty = useRef(false);
  const [askFirst, question] = useAsk();
  const g = groups.find((x) => x.slug === group);

  useEffect(() => {
    let live = true;
    ask<{ drafts: DraftRow[] }>(desk, "").then((d) => live && setDrafts(d.drafts), () => {});
    return () => { live = false; };
  }, [desk, turn]);
  useEffect(() => {
    const stay = (e: BeforeUnloadEvent) => { if (dirty.current) e.preventDefault(); };
    window.addEventListener("beforeunload", stay);
    return () => window.removeEventListener("beforeunload", stay);
  }, []);

  const nameOf = (id: string) => {
    const x = groups.find((y) => y.slug === slugOf(id));
    const m = x?.members.find((y) => memberId(x, y) === id);
    return m ? m.name : x?.name ?? id;
  };
  function open(next: string, inGroup = slugOf(next)) {
    const go = () => { dirty.current = false; setGroup(inGroup); setAbout(next); };
    if (dirty.current) askFirst({ title: t.pageUnsaved, yes: t.pageLeave, go });
    else go();
  }
  return (
    <>
      <p className={desk.by === "owner" ? "admin-intro" : undefined}>{desk.by === "owner" ? "Write a text and add photos and albums for a group or a member. Save a draft as often as you like: visitors see nothing until you press Post to the site." : t.pageIntro}</p>
      {children}
      {drafts.length > 0 && (
        <section className="page-drafts" aria-label={t.pageDrafts}>
          <h2 className="subtitle">{t.pageDrafts}</h2>
          <ul>{drafts.map((d) => <li key={d.about}><Button look={d.about === about ? "pink" : "surface"} aria-label={`${t.pageOpen}: ${nameOf(d.about)}`} onClick={() => open(d.about)}>{nameOf(d.about)}<span className="page-state">{t.pageStates[d.state]}</span></Button></li>)}</ul>
        </section>
      )}
      <div className="card-form page-pick">
        <label htmlFor="page-group">{t.sendAbout}</label>
        <select id="page-group" value={group} onChange={(e) => open("", e.target.value)}>
          <option value="">{t.pickGroup}</option>
          {groups.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}
        </select>
        {g && (
          <select aria-label={t.sendWho} value={about} onChange={(e) => open(e.target.value, g.slug)}>
            <option value="">{t.sendWho}</option>
            <option value={g.slug}>{t.sendGroup}</option>
            {g.members.map((m) => <option key={m.slug} value={memberId(g, m)}>{m.name}</option>)}
          </select>
        )}
      </div>
      {question}
      {about && <Work key={about} desk={desk} facts={facts} about={about} name={nameOf(about)} onDirty={(x) => { dirty.current = x; }} onSaved={() => setTurn((n) => n + 1)} />}
    </>
  );
}

function Work({ desk, facts, about, name, onDirty, onSaved }: { desk: Desk; facts: FactsDesk; about: string; name: string; onDirty: (dirty: boolean) => void; onSaved: () => void }) {
  const t = useWords();
  const readerLang = useLang();
  const owner = desk.by === "owner";
  const [work, setWork] = useState<PageWork>();
  const [content, setContent] = useState<PageContent>(EMPTY);
  const [picked, setPicked] = useState<Record<string, PickedPhoto>>({}); // New photos not sent yet, by the space they are for.
  const [note, setNote] = useState("");
  const [askFirst, question] = useAsk();
  const [allowed, setAllowed] = useState(false);
  const [lang, setLang] = useState<Lang>(readerLang);
  const [round, setRound] = useState(0); // Starts the text boxes over when something else was loaded.
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(false);
  const wide = useWide();
  const shown = useRef<HTMLDivElement>(null);
  const [problem, setProblem] = useState("");
  const [done, setDone] = useState("");

  function show(next: PageWork) {
    setWork(next);
    setContent(next.draft?.content ?? next.live?.content ?? EMPTY);
    setNote(next.draft?.note ?? "");
    setPicked({});
    setRound((n) => n + 1);
    onDirty(false);
  }
  const start = useRef(show);
  useEffect(() => {
    let live = true;
    during(ask<PageWork>(desk, `?about=${encodeURIComponent(about)}`)).then((w) => live && start.current(w), () => live && setProblem(t.didNotWork));
    return () => { live = false; };
  }, [desk, about, t]);

  function change(next: Partial<PageContent>) {
    setContent((c) => ({ ...c, ...next }));
    setProblem("");
    setDone("");
    onDirty(true);
  }
  const changeAlbum = (id: string, next: Partial<Album>) => change({ albums: content.albums.map((a) => (a.id === id ? { ...a, ...next } : a)) });
  const choose = (slot: string) => (photo: PickedPhoto) => { setPicked((p) => ({ ...p, [slot]: photo })); change({}); };

  if (!work) return <p role="alert" className="account-problem">{problem}</p>;
  const cover = releaseSlot(about);
  const hasNew = Object.keys(picked).length > 0;
  const state = work.draft?.state ?? (work.live ? (work.live.shown ? "live" : "hidden") : "none");

  async function run(what: string, says: string) {
    const saves = ["save", "send", "post"].includes(what);
    if (saves) {
      // The server checks the same things again.
      const long = LANGS.some((l) => (content.text[l]?.length ?? 0) > LIMITS.text || content.albums.some((a) => (a.text[l]?.length ?? 0) > LIMITS.albumText));
      if (long) return setProblem(owner ? "One text is too long. Please make it shorter." : t.didNotWork);
      const full = { ...content, ...(picked[mainSlot(about)] && { photo: "new" }), ...(cover && picked[cover] && { cover: "new" }), albums: content.albums.map((a) => (picked[albumSlot(about, a.id)] ? { ...a, photo: "new" } : a)) };
      const missing = what === "save" ? null : pageProblem(full, desk.by, note);
      if (missing) return setProblem(t.pageNeed[missing]);
      if (content.source && !/^https:\/\/\S+$/.test(content.source.trim())) return setProblem(t.sendNeed.link);
      if (!owner && hasNew && !allowed) return setProblem(t.pageAllowed);
    }
    setBusy(true);
    setProblem("");
    setDone("");
    try {
      let next = content;
      const send = async (slot: string) => {
        const form = new FormData();
        form.set("about", about);
        form.set("allowed", "yes");
        for (const [size, blob] of Object.entries(picked[slot]) as [string, Blob][]) form.set(size, blob, `${size}.webp`);
        const { id } = await ask<{ id: string }>(desk, "/photo", form);
        next = slot === mainSlot(about) ? { ...next, photo: id } : slot === cover ? { ...next, cover: id } : { ...next, albums: next.albums.map((a) => (albumSlot(about, a.id) === slot ? { ...a, photo: id } : a)) };
        // Kept as it goes, so trying again after a problem does not send the same photo twice.
        setContent(next);
        setPicked(({ [slot]: _, ...rest }) => rest);
      };
      const saved = await during((async () => {
        if (saves) for (const slot of Object.keys(picked)) if (slot === mainSlot(about) || slot === cover || content.albums.some((a) => albumSlot(about, a.id) === slot)) await send(slot);
        return ask<PageWork>(desk, "", saves ? { about, do: what, content: next, note } : { about, do: what });
      })());
      if (what === "post") await refreshPhotos();
      show(saved);
      setDone(says);
      onSaved();
    } catch (error) {
      setProblem(error instanceof Error && error.message === "429" ? t.sendFull : t.didNotWork);
    }
    setBusy(false);
  }

  const photoOf = (slot: string, id: string | undefined, alt: string, icon: "music" | "groups" = "music") =>
    picked[slot] || id ? <DraftPhoto photo={picked[slot]?.[480 as Size]} from={`${desk.where}/photo?id=${id}`} headers={desk.headers} alt={alt} /> : <Photo key={round} slot={slot} label={<Icon name={icon} size={36} />} alt={alt} />;
  /** Beside the form, the preview goes to the part someone starts working on. */
  const follow = (part: string) => () => {
    const box = shown.current;
    if (!wide || !box) return;
    const album = byYear(content.albums).findIndex((a) => a.id === part);
    const place = part === "story" ? box.querySelector(".story") : box.querySelectorAll(".albums > li")[album];
    const top = part === "top" ? 0 : place && place.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - 20;
    if (top != null) box.scrollTo({ top, behavior: stayStill() ? "auto" : "smooth" });
  };
  const nothing = content.albums.length === 0 && !LANGS.some((l) => content.text[l]);
  const mine = newPhotos(about, content).length > 0 || hasNew;

  return (
    <div className={`page-work${wide ? " is-split" : ""}`} aria-busy={busy}>
      <div className="page-work-head"><h2 className="subtitle">{name}</h2><span className="page-state">{t.pageStates[state]}</span></div>

      <div className="page-form">
        <section className="admin-group page-photos" onFocus={follow("top")}>
          {[{ title: t.pagePhoto, slot: mainSlot(about), id: content.photo, icon: "groups" as const }, ...(cover ? [{ title: `${t.latestRelease}: ${t.cover}`, slot: cover, id: content.cover, icon: "music" as const }] : [])].map((p) => (
            <div key={p.slot} className="page-part">
              <h3>{p.title}</h3>
              <div className="page-photo">{photoOf(p.slot, p.id, p.title, p.icon)}</div>
              <PhotoPick onPhoto={choose(p.slot)} onProblem={setProblem} />
            </div>
          ))}
        </section>

        <div className="card-form page-pick">
          <label htmlFor="page-lang">{t.pageLang}</label>
          <select id="page-lang" aria-describedby="page-lang-hint" value={lang} onChange={(e) => setLang(e.target.value as Lang)}>{LANGS.map((l) => <option key={l} value={l}>{LANG_NAMES[l]}{content.text[l] || content.albums.some((a) => a.text[l]) ? " ✓" : ""}</option>)}</select>
          <p id="page-lang-hint" className="muted">{t.pageLangHint}</p>
        </div>
        <Suspense><PageFacts about={about} lang={lang} desk={facts} /></Suspense>

        <section className="admin-group page-part" onFocus={follow("story")}>
          <h3>{t.pageText}</h3>
          <p>{t.pageTextHint}</p>
          <TextEditor key={`${round} ${lang}`} label={`${t.pageText}, ${LANG_NAMES[lang]}`} lang={lang} text={content.text[lang] ?? ""} most={LIMITS.text} onText={(text) => change({ text: { ...content.text, [lang]: text } })} />
          <p className="muted">{t.sendRules}</p>
        </section>

        <section className="admin-group page-part">
          <h3>{t.albums}</h3>
          {content.albums.map((a, i) => (
            <fieldset key={a.id} className="album-edit" onFocus={follow(a.id)}>
              <legend className="vh">{a.title || `${t.albums} ${i + 1}`}</legend>
              <div className="album-edit-cover">
                <div className="album-cover">{photoOf(albumSlot(about, a.id), a.photo, a.title)}</div>
                <PhotoPick onPhoto={choose(albumSlot(about, a.id))} onProblem={setProblem} />
              </div>
              <div className="album-edit-words">
                <label>{t.albumName}<input type="text" autoComplete="off" maxLength={LIMITS.title} value={a.title} onChange={(e) => changeAlbum(a.id, { title: e.target.value })} /></label>
                <div className="album-edit-row">
                  <label>{t.albumKind}<select value={a.kind} onChange={(e) => changeAlbum(a.id, { kind: e.target.value as Album["kind"] })}>{ALBUM_KINDS.map((k) => <option key={k} value={k}>{t.albumKinds[k]}</option>)}</select></label>
                  <label>{t.albumYear}<select value={a.year} onChange={(e) => changeAlbum(a.id, { year: e.target.value })}><option value="">-</option>{Array.from({ length: new Date().getFullYear() - 1995 }, (_, n) => String(new Date().getFullYear() - n)).map((y) => <option key={y}>{y}</option>)}</select></label>
                </div>
                <b>{t.albumText}</b>
                <TextEditor key={`${round} ${lang}`} label={`${t.albumText}, ${LANG_NAMES[lang]}`} lang={lang} text={a.text[lang] ?? ""} most={LIMITS.albumText} onText={(text) => changeAlbum(a.id, { text: { ...a.text, [lang]: text } })} />
                <Button look="quiet" className="edit-add" onClick={() => change({ albums: content.albums.filter((b) => b.id !== a.id) })}>{t.albumRemove}<span className="vh">: {a.title}</span></Button>
              </div>
            </fieldset>
          ))}
          {content.albums.length < LIMITS.albums && <Button look="quiet" onClick={() => change({ albums: [...content.albums, newAlbum()] })}><Icon name="plus" size={20} />{t.albumAdd}</Button>}
        </section>

        <section className="admin-group page-part">
          <label htmlFor="page-source">{owner ? t.sendLinkMaybe : t.sendLink}</label>
          <input id="page-source" type="url" autoComplete="off" maxLength={500} placeholder="https://" value={content.source} onChange={(e) => change({ source: e.target.value })} />
          {!owner && mine && (
            <>
              <label htmlFor="page-note">{t.sendTexts.photo}</label>
              <textarea id="page-note" rows={3} maxLength={LIMITS.note} value={note} onChange={(e) => { setNote(e.target.value); change({}); }} />
              {hasNew && <label className="apply-adult"><input type="checkbox" checked={allowed} onChange={(e) => { setAllowed(e.target.checked); setProblem(""); }} />{t.pageAllowed}</label>}
            </>
          )}
          {owner && <p className="muted">Only use photos you are allowed to use.</p>}
        </section>

      </div>

      <div className="page-side">
        {(wide || preview) && (
          <section className="page-preview" aria-label={t.pagePreview} ref={wide ? undefined : showBox}>
            {wide && <h3>{t.pagePreview}</h3>}
            {/* It scrolls by itself, so the keyboard must reach it too. */}
            <div ref={shown} tabIndex={wide ? 0 : undefined}>
              <div className="card page-preview-top">
                <h2>{name}</h2>
                <div className="row">
                  <div className="page-photo">{photoOf(mainSlot(about), content.photo, t.pagePhoto, "groups")}</div>
                  {cover && (picked[cover] || content.cover) && <div className="page-photo">{photoOf(cover, content.cover, t.cover)}</div>}
                </div>
                {nothing && <p>{t.pageNothing}</p>}
              </div>
              <PageView about={about} name={name} content={{ ...content, source: /^https:\/\/[^\s/]+/.test(content.source) ? content.source : "" }} lang={lang} t={t} coverOf={(a) => photoOf(albumSlot(about, a.id), a.photo, a.title)} />
            </div>
          </section>
        )}

        <div className="page-actions">
          <p role="alert" className="account-problem">{problem}</p>
          <p role="status">{done}</p>
          <div className="row">
            <Button look="pink" disabled={busy} onClick={() => (owner ? run("post", "Posted. Visitors see it within about a minute.") : run("send", t.pageSent))}>{owner ? "Post to the site" : t.pageReady}</Button>
            <Button disabled={busy} onClick={() => run("save", t.pageSaved)}>{t.pageSave}</Button>
            {!wide && <Button aria-pressed={preview} onClick={() => setPreview(!preview)}>{preview ? t.pagePreviewHide : t.pagePreview}</Button>}
            {owner && work.live && <Button disabled={busy} onClick={() => run(work.live!.shown ? "hide" : "show", work.live!.shown ? "Taken off the site. Your words and albums are kept here." : "Back on the site.")}>{work.live.shown ? "Take off the site" : "Put back on the site"}</Button>}
            {work.draft && <Button disabled={busy} onClick={() => askFirst({ title: t.pageDropSure, text: t.pageDropText, yes: t.pageDrop, go: () => run("drop", "") })}>{t.pageDrop}</Button>}
          </div>
        </div>
        {question}
      </div>
    </div>
  );
}
