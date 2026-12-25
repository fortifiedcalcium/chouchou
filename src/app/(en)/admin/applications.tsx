"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui";
import type { Applicant } from "@/lib/apply-rules";
import { LANG_NAMES } from "@/lib/i18n/lang";
import { words } from "@/lib/i18n/words";
import { during, patience } from "@/lib/waiting";

const PROBLEM = "Something went wrong. Please try again.";
const VIEWS = { new: "New", yes: "Yes", no: "No" } as const;
type View = keyof typeof VIEWS;

/** Everyone who applied, newest first. The marks are only for the owner. */
export function Applications({ adminKey }: { adminKey: string }) {
  const [rows, setRows] = useState<Applicant[]>();
  const [view, setView] = useState<View>("new");
  const [problem, setProblem] = useState("");

  useEffect(() => {
    during(fetch("/api/admin/applications", { headers: { "x-admin-key": adminKey }, signal: patience() }))
      .then(async (r) => { if (!r.ok) throw new Error(); setRows(((await r.json()) as { applications: Applicant[] }).applications); })
      .catch(() => setProblem(PROBLEM));
  }, [adminKey]);

  async function put(id: string, mark: View) {
    setProblem("");
    try {
      const response = await during(fetch("/api/admin/applications", { method: "POST", signal: patience(), headers: { "x-admin-key": adminKey, "Content-Type": "application/json" }, body: JSON.stringify({ id, mark }) }));
      if (!response.ok) throw new Error();
      setRows((all) => all?.map((r) => (r.id === id ? { ...r, mark } : r)));
    } catch {
      setProblem(PROBLEM);
    }
  }

  const shown = rows?.filter((r) => r.mark === view) ?? [];
  const t = words.en;
  return (
    <>
      <p className="admin-intro">People who want to help run Chouchou, newest first. Sort them into Yes and No for yourself: they cannot see it, and nobody gets any access or email from it. Write to the ones you like.</p>
      <p role="alert" className="is-problem">{problem}</p>
      <div role="group" aria-label="Which applications" className="view-switch admin-tabs">
        {(Object.keys(VIEWS) as View[]).map((v) => <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>{VIEWS[v]} ({rows?.filter((r) => r.mark === v).length ?? 0})</button>)}
      </div>
      {rows && shown.length === 0 && <p className="admin-intro">None here.</p>}
      <ul className="applicants">
        {shown.map((r) => (
          <li key={r.id} className="admin-group">
            <h2>{t.roles[r.role][0]}</h2>
            <p><a href={`mailto:${r.email}`}>{r.email}</a>{r.nickname && ` · ${r.nickname}`}</p>
            <p className="muted">{new Date(r.sentAt * 1000).toLocaleDateString("en", { dateStyle: "medium" })} · {r.languages.map((l) => LANG_NAMES[l]).join(", ")}{r.helps.length > 0 && ` · ${r.helps.map((h) => t.helps[h]).join(", ")}`}</p>
            <p className="apply-text">{r.why}</p>
            <div className="fan-actions">
              {(Object.keys(VIEWS) as View[]).filter((v) => v !== view).map((v) => <Button key={v} look="quiet" onClick={() => put(r.id, v)}>{v === "new" ? "Back to New" : VIEWS[v]}<span className="vh"> for {r.email}</span></Button>)}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
