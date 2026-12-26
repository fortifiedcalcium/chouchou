"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui";
import { ROLES, type Applicant, type Helper } from "@/lib/apply-rules";
import { LANG_NAMES } from "@/lib/i18n/lang";
import { en as t } from "@/lib/i18n/words/en";
import type { Role } from "@/lib/team-rules";
import { during } from "@/lib/waiting";
import { askAdmin, PROBLEM } from "./ask";

const MARKS = { new: "New", yes: "Yes", no: "No" } as const;
type Mark = keyof typeof MARKS;
type Data = { applications: Applicant[]; team: Helper[] };
const day = (seconds: number) => new Date(seconds * 1000).toLocaleDateString("en", { dateStyle: "medium" });

/** Opens the owner's own email app with the message ready. The site itself sends no email. */
function WelcomeEmail({ to, role }: { to: string; role: Role }) {
  const jobs = {
    contributor: "You can write group and member pages, add photos and albums, and fix facts. Save drafts as often as you like. I look at everything before it goes on the site.",
    moderator: "You can check the nicknames fans choose, and hide any that are rude or give away who someone is.",
  };
  const body = `Hi!\n\nThank you for offering to help. You are now a ${t.roles[role][0].toLowerCase()} on Chouchou!\n\n${jobs[role]}\n\nHow to start:\n1. Open ${window.location.origin}/team\n2. Sign in with this Google account (${to})\n3. Say hello in the Team chat\n\nYou help when you have time, and you can stop whenever you like.\n\nWelcome to the team!`;
  return <a className="btn btn-quiet" href={`mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent("Welcome to the Chouchou team!")}&body=${encodeURIComponent(body)}`}>Write welcome email<span className="vh">: {to}</span></a>;
}

/** Everyone who applied, newest first, and who is on the team. */
export function Applications({ adminKey }: { adminKey: string }) {
  const [data, setData] = useState<Data>({ applications: [], team: [] });
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<Mark | "team">("new");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  useEffect(() => {
    during(askAdmin<Data>(adminKey, "applications")).then((d) => { setData(d); setReady(true); }, () => setProblem(PROBLEM));
  }, [adminKey]);

  /** { id, mark } sorts an application. { id, role } puts someone on the team, changes their role, or with null takes them off. */
  async function change(body: { id: string; mark: Mark } | { id: string; role: Role | null }) {
    setBusy(true);
    setProblem("");
    try {
      setData(await during(askAdmin<Data>(adminKey, "applications", body)));
    } catch {
      setProblem(PROBLEM);
    }
    setBusy(false);
  }

  const shown = data.applications.filter((r) => r.mark === view);
  const count = (v: Mark | "team") => (v === "team" ? data.team.length : data.applications.filter((r) => r.mark === v).length);
  return (
    <>
      <p className="admin-intro">
        {view === "team"
          ? "These people can open the team page, where moderators hide nicknames and contributors send you things to check. Pink is the role someone has now. Nobody here can see this admin page."
          : "People who want to help run Chouchou, newest first. They cannot see how you sort them. Someone gets access only when you add them to the team, and then their tools appear by themselves: in a welcome the next time they open Chouchou, in My account and in the footer. Then press Write welcome email: it opens your own email app with the message ready to send."}
      </p>
      <p role="alert" className="is-problem">{problem}</p>
      <div role="group" aria-label="Which people" className="view-switch admin-tabs">
        {([...Object.keys(MARKS), "team"] as (Mark | "team")[]).map((v) => <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>{v === "team" ? "Team" : MARKS[v]} ({count(v)})</button>)}
      </div>
      {ready && count(view) === 0 && <p className="admin-intro">None here.</p>}
      <ul className="applicants">
        {view === "team" && data.team.map((h) => (
          <li key={h.id} className="admin-group">
            <h2>{h.nickname ?? "No nickname yet"}</h2>
            <p><a href={`mailto:${h.email}`}>{h.email}</a></p>
            <p className="muted">On the team since {day(h.since)}</p>
            <div className="fan-actions">
              <div role="group" aria-label={`Role of ${h.email}`} className="view-switch role-switch">
                {ROLES.map((role) => <button key={role} type="button" disabled={busy} aria-pressed={h.role === role} onClick={() => h.role !== role && change({ id: h.id, role })}>{t.roles[role][0]}</button>)}
              </div>
              <WelcomeEmail to={h.email} role={h.role} />
              <Button look="quiet" disabled={busy} onClick={() => change({ id: h.id, role: null })}>Take off the team<span className="vh">: {h.email}</span></Button>
            </div>
          </li>
        ))}
        {view !== "team" && shown.map((r) => (
          <li key={r.id} className="admin-group">
            <h2>{t.roles[r.role][0]}</h2>
            <p><a href={`mailto:${r.email}`}>{r.email}</a>{r.nickname && ` · ${r.nickname}`}</p>
            <p className="muted">{day(r.sentAt)} · {r.languages.map((l) => LANG_NAMES[l]).join(", ")}{r.helps.length > 0 && ` · ${r.helps.map((h) => t.helps[h]).join(", ")}`}</p>
            <p className="apply-text">{r.why}</p>
            <div className="fan-actions">
              {view === "yes" && (data.team.some((h) => h.id === r.id) ? <><span className="muted">On the team</span><WelcomeEmail to={r.email} role={data.team.find((h) => h.id === r.id)!.role} /></> : <Button look="quiet" disabled={busy} onClick={() => change({ id: r.id, role: r.role })}>Add to the team<span className="vh">: {r.email}</span></Button>)}
              {(Object.keys(MARKS) as Mark[]).filter((v) => v !== view).map((v) => <Button key={v} look="quiet" disabled={busy} onClick={() => change({ id: r.id, mark: v })}>{v === "new" ? "Back to New" : MARKS[v]}<span className="vh"> for {r.email}</span></Button>)}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
