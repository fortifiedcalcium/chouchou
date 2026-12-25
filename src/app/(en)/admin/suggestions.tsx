"use client";

import { useEffect, useState } from "react";
import { SentText } from "@/components/changed";
import { Button } from "@/components/ui";
import { everyone, groups, memberId, photoSlotsOf } from "@/lib/data";
import { en as t } from "@/lib/i18n/words/en";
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

/** What contributors sent. Nothing shows on the site until the owner uses it. */
export function Suggestions({ adminKey, onPhoto }: { adminKey: string; onPhoto: () => Promise<void> }) {
  const [rows, setRows] = useState<Row[]>();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  useEffect(() => {
    during(askAdmin<{ suggestions: Row[] }>(adminKey, "suggestions")).then((d) => setRows(d.suggestions), () => setProblem(PROBLEM));
  }, [adminKey]);

  async function answer(row: Row, use: boolean) {
    setBusy(true);
    setProblem("");
    try {
      await during(askAdmin(adminKey, "suggestions", { id: row.id, use }));
      setRows((all) => all?.filter((r) => r.id !== row.id));
      if (use && row.kind === "photo") await onPhoto();
    } catch (error) {
      setProblem(error instanceof Error ? error.message : PROBLEM);
    }
    setBusy(false);
  }

  return (
    <>
      <p className="admin-intro">What contributors sent, oldest first. Crossed-out words should go, highlighted words are new. Using a photo puts it on the site and replaces the one there. Facts, mistakes and translations do not change the site by themselves: accept the good ones, and have them added.</p>
      <p role="alert" className="is-problem">{problem}</p>
      {rows?.length === 0 && <p className="admin-intro">Nothing is waiting.</p>}
      <ul className="applicants">
        {rows?.map((r) => {
          const name = nameOf(r.about);
          return (
            <li key={r.id} className="admin-group">
              <h2>{name}</h2>
              <p className="muted">{t.sendKinds[r.kind]} · {r.email}</p>
              {r.kind === "photo" && <WaitingPhoto adminKey={adminKey} id={r.id} name={name} />}
              <SentText text={r.text} t={t} />
              {r.source && <p><a href={r.source} target="_blank" rel="noopener noreferrer nofollow">{r.source}</a></p>}
              <div className="fan-actions">
                <Button look="quiet" disabled={busy} onClick={() => answer(r, true)}>{r.kind === "photo" ? "Use this photo" : "Accept"}<span className="vh"> for {name}</span></Button>
                <Button look="quiet" disabled={busy} onClick={() => answer(r, false)}>No<span className="vh"> for {name}</span></Button>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
