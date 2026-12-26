"use client";

import { useEffect, useMemo, useState } from "react";
import { Changed, SentText } from "@/components/changed";
import { PageView } from "@/components/page-view";
import { DraftPhoto } from "@/components/photo";
import { Button } from "@/components/ui";
import { readChange } from "@/lib/changes";
import { LOCKED } from "@/lib/fact-edits";
import { everyone, groups, memberId, photoSlotsOf } from "@/lib/data";
import { en as t } from "@/lib/i18n/words/en";
import { LANG_NAMES, LANGS } from "@/lib/i18n/lang";
import { EMPTY, type PageContent, type SentPage } from "@/lib/page-rules";
import { plainText } from "@/lib/rich-text";
import type { Suggestion } from "@/lib/team-rules";
import { during, patience } from "@/lib/waiting";
import { askAdmin, PROBLEM } from "./ask";

type Row = Suggestion & { email: string };

function nameOf(about: string) {
  for (const g of groups) {
    const space = photoSlotsOf(g).find((s) => s.slot === about);
    if (space) return `${g.name}, ${space.label}`;
    if (g.slug === about) return g.name;
  }
  const found = everyone.find(({ group, member }) => memberId(group, member) === about);
  return found ? `${found.group.name}, ${found.member.name}` : "The whole site";
}

/** A waiting photo has no public address, so it is fetched with the key. */
function WaitingPhoto({ adminKey, id, name }: { adminKey: string; id: string; name: string }) {
  const [src, setSrc] = useState<string>();
  const [gone, setGone] = useState(false);
  useEffect(() => {
    let url = "";
    let live = true;
    fetch(`/api/admin/suggestions/photo?id=${id}`, { headers: { "x-admin-key": adminKey }, signal: patience() })
      .then(async (r) => { if (!r.ok) throw new Error(); const blob = await r.blob(); if (live) setSrc((url = URL.createObjectURL(blob))); })
      .catch(() => live && setGone(true));
    return () => { live = false; if (url) URL.revokeObjectURL(url); };
  }, [adminKey, id]);
  return src ? <img src={src} alt={`Sent for ${name}`} className="team-photo" /> : <p className="muted">{gone ? "This photo could not be shown." : "Getting the photo…"}</p>;
}

/** Every part of a page as [what it is, its words], to compare two versions. */
const partsOf = (c: PageContent) => new Map([
  ...LANGS.map((l): [string, string] => [`${t.pageText} (${LANG_NAMES[l]})`, plainText(c.text[l] ?? "")]),
  ...c.albums.flatMap((a) => [
    [`${t.albumName} ${a.id}`, [a.title, t.albumKinds[a.kind], a.year].filter(Boolean).join(", ")] as [string, string],
    ...LANGS.map((l): [string, string] => [`${t.albumText} ${a.id} (${LANG_NAMES[l]})`, plainText(a.text[l] ?? "")]),
  ]),
  [t.pageSource, c.source] as [string, string],
]);

/** A finished page: what changes on the site, its new photos, and how it will look. */
function SentPageCard({ adminKey, page, busy, onAnswer }: { adminKey: string; page: SentPage; busy: boolean; onAnswer: (use: boolean) => void }) {
  const name = nameOf(page.about);
  const headers = useMemo(() => ({ "x-admin-key": adminKey }), [adminKey]);
  const now = partsOf(page.content);
  const before = partsOf(page.live ?? EMPTY);
  const changes = [...new Set([...before.keys(), ...now.keys()])].filter((k) => (before.get(k) ?? "") !== (now.get(k) ?? ""));
  const titleOf = (id: string) => [...page.content.albums, ...(page.live?.albums ?? [])].find((a) => a.id === id)?.title;
  const photo = (id: string, alt: string) => <DraftPhoto from={`/api/admin/pages/photo?id=${id}`} headers={headers} alt={alt} />;
  return (
    <li className="admin-group">
      <h2>{name}</h2>
      <p className="muted">Whole page · {page.email}</p>
      {changes.map((k) => <div key={k}><p className="muted">{k.replace(/ [0-9a-f]{8}\b/, (id) => (k.startsWith(t.albumName) ? "" : `: ${titleOf(id.trim()) ?? ""}`))}</p><p className="apply-text"><Changed old={before.get(k) ?? ""} now={now.get(k) ?? ""} t={t} /></p></div>)}
      {([["main photo", page.content.photo], ["cover of the latest release", page.content.cover]] as const).map(([what, id]) => id && <div key={what}><p className="muted">New {what}, in place of the one on the site</p><div className="page-photo">{photo(id, `${name}, ${what}`)}</div></div>)}
      {page.note && <><p className="muted">{t.sendTexts.photo}</p><p className="apply-text">{page.note}</p></>}
      <details className="sent-look"><summary>{t.pagePreview}</summary><PageView about={page.about} name={nameOf(page.about).split(", ").at(-1)!} content={page.content} lang="en" t={t} coverOf={(a) => a.photo && photo(a.photo, a.title)} /></details>
      <div className="fan-actions">
        <Button look="pink" disabled={busy} onClick={() => onAnswer(true)}>Post to the site<span className="vh">: {name}</span></Button>
        <Button look="quiet" disabled={busy} onClick={() => onAnswer(false)}>Not yet<span className="vh">: {name}</span></Button>
      </div>
    </li>
  );
}

/** What contributors sent. Nothing shows on the site until the owner uses it. */
export function Suggestions({ adminKey, onPhoto }: { adminKey: string; onPhoto: () => Promise<void> }) {
  const [rows, setRows] = useState<Row[]>();
  const [pages, setPages] = useState<SentPage[]>();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [byHand, setByHand] = useState(0); // Accepted now, but still to be made in the files.

  useEffect(() => {
    during(Promise.all([askAdmin<{ suggestions: Row[] }>(adminKey, "suggestions"), askAdmin<{ pages: SentPage[] }>(adminKey, "pages/sent")]))
      .then(([s, p]) => { setRows(s.suggestions); setPages(p.pages); }, () => setProblem(PROBLEM));
  }, [adminKey]);

  async function answerPage(page: SentPage, use: boolean) {
    setBusy(true);
    setProblem("");
    try {
      await during(askAdmin(adminKey, "pages/sent", { id: page.id, version: page.version, use }));
      setPages((all) => all?.filter((p) => p.id !== page.id));
      if (use) await onPhoto();
    } catch (error) {
      setProblem(error instanceof Error ? error.message : PROBLEM);
    }
    setBusy(false);
  }

  async function answer(row: Row, use: boolean) {
    setBusy(true);
    setProblem("");
    try {
      await during(askAdmin(adminKey, "suggestions", { id: row.id, use }));
      setRows((all) => all?.filter((r) => r.id !== row.id));
      const change = readChange(row.text);
      if (use && row.kind !== "photo" && (!change || LOCKED.includes(change.en))) setByHand((n) => n + 1);
      if (use && row.kind === "photo") await onPhoto();
    } catch (error) {
      setProblem(error instanceof Error ? error.message : PROBLEM);
    }
    setBusy(false);
  }

  return (
    <>
      <p className="admin-intro">What contributors sent, oldest first. Crossed-out words should go, highlighted words are new. Using a photo puts it on the site and replaces the one there. A whole page goes on the site when you press Post to the site; Not yet sends it back to its writer, who keeps the draft. Changes to facts on a page go on the site too, in their own language. A birthday goes on by itself too, everywhere on the site, within about an hour. Anything else, such as a mistake elsewhere on the site, you accept here and then ask Claude to make.</p>
      <p role="alert" className="is-problem">{problem}</p>
      <div role="status">{byHand > 0 && <p className="admin-intro"><b>Accepted, but not on the site yet. Ask Claude: “Put the accepted changes on the site”.</b></p>}</div>
      {rows?.length === 0 && pages?.length === 0 && <p className="admin-intro">Nothing is waiting.</p>}
      <ul className="applicants">
        {pages?.map((p) => <SentPageCard key={p.id} adminKey={adminKey} page={p} busy={busy} onAnswer={(use) => answerPage(p, use)} />)}
        {rows?.map((r) => {
          const name = nameOf(r.about);
          const change = readChange(r.text);
          const yes = r.kind === "photo" ? "Use this photo" : change && !LOCKED.includes(change.en) ? "Put on the site" : "Accept, then ask Claude";
          return (
            <li key={r.id} className="admin-group">
              <h2>{name}</h2>
              <p className="muted">{t.sendKinds[r.kind]} · {r.email}</p>
              {r.kind === "photo" && <WaitingPhoto adminKey={adminKey} id={r.id} name={name} />}
              <SentText text={r.text} t={t} />
              {r.source && <p><a href={r.source} target="_blank" rel="noopener noreferrer nofollow">{r.source}</a></p>}
              <div className="fan-actions">
                <Button look="quiet" disabled={busy} onClick={() => answer(r, true)}>{yes}<span className="vh"> for {name}</span></Button>
                <Button look="quiet" disabled={busy} onClick={() => answer(r, false)}>No<span className="vh"> for {name}</span></Button>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
