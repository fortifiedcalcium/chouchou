"use client";

import { useEffect, useState } from "react";
import { useAsk } from "@/components/ask-first";
import { Button } from "@/components/ui";
import type { Adoption } from "@/lib/adopt-rules";
import { ROLES, type Applicant, type Helper, type Mailed } from "@/lib/apply-rules";
import { groups } from "@/lib/data";
import { LANG_NAMES, listOf } from "@/lib/i18n/lang";
import { en as t } from "@/lib/i18n/words/en";
import { badgeFor } from "@/lib/milestone-rules";
import type { Role } from "@/lib/team-rules";
import { welcomeEmail } from "@/lib/welcome";
import { during } from "@/lib/waiting";
import { askAdmin, PROBLEM } from "./ask";

const MARKS = { new: "New", yes: "Yes", no: "No" } as const;
type Mark = keyof typeof MARKS;
type Data = { applications: Applicant[]; team: Helper[]; mailOn?: boolean; mailed?: Mailed };
const day = (seconds: number) => new Date(seconds * 1000).toLocaleDateString("en", { dateStyle: "medium" });

const groupName = (slug: string) => groups.find((g) => g.slug === slug)?.name ?? slug;

/** Opens the owner's own email app with the message ready. Only until the site can send it. */
function WriteEmail({ to, role }: { to: string; role: Role }) {
  const { subject, text } = welcomeEmail(role, window.location.origin);
  return <a className="btn btn-quiet" href={`mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`}>Write welcome email<span className="vh">: {to}</span></a>;
}

/** The groups someone looks after, and those they asked for. */
function Groups({ of }: { of: Adoption[] }) {
  const line = (yes: boolean) => listOf("en", of.filter((a) => a.yes === yes).map((a) => groupName(a.group)));
  return <>{line(true) && <p><b>Looks after {line(true)}</b></p>}{line(false) && <p><b>Wants to look after {line(false)}</b></p>}</>;
}

/** Everyone who applied, newest first, and who is on the team. */
export function Applications({ adminKey }: { adminKey: string }) {
  const [ask, question] = useAsk();
  const [data, setData] = useState<Data>({ applications: [], team: [] });
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<Mark | "team">("new");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  useEffect(() => {
    during(askAdmin<Data>(adminKey, "applications")).then((d) => { setData(d); setReady(true); }, () => setProblem(PROBLEM));
  }, [adminKey]);

  /** { id, mark } sorts an application. { id, role } puts someone on the team, changes their role, or with null takes them off. { id, welcome } sends the welcome email again. */
  async function change(body: { id: string; mark: Mark } | { id: string; role: Role | null } | { id: string; welcome: true } | { id: string; group: string; yes: boolean }) {
    setBusy(true);
    setProblem("");
    try {
      setData(await during(askAdmin<Data>(adminKey, "applications", body)));
    } catch {
      setProblem(PROBLEM);
    }
    setBusy(false);
  }

  const welcome = (h: Helper) => data.mailOn
    ? <Button look="quiet" disabled={busy} onClick={() => change({ id: h.id, welcome: true })}>Send welcome email<span className="vh">: {h.email}</span></Button>
    : <WriteEmail to={h.email} role={h.role} />;
  const shown = data.applications.filter((r) => r.mark === view);
  const count = (v: Mark | "team") => (v === "team" ? data.team.length : data.applications.filter((r) => r.mark === v).length);
  return (
    <>
      <p className="admin-intro">
        {view === "team"
          ? "These people can open the team page, where moderators hide nicknames and contributors send you things to check. A contributor can look after many groups, and a group can have several people. You say yes to each one, and the group page then names them. Pink is the role someone has now. Nobody here can see this admin page."
          : `People who want to help run Chouchou, newest first. They cannot see how you sort them. Someone gets access only when you add them to the team. If they asked for one group, they get it then; with more, say yes to each under Team. After that, their tools appear by themselves: in a welcome the next time they open Chouchou, in My account and in the footer. ${data.mailOn ? "They get a welcome email at the same moment." : "Then press Write welcome email: it opens your own email app with the message ready to send."}`}
      </p>
      <p role="alert" className="is-problem">{problem || (data.mailed?.sent === false && `They are on the team, but the email to ${data.mailed.to} was not sent. Check the two Gmail settings in Cloudflare, then press Send welcome email.`)}</p>
      <p role="status">{!problem && data.mailed?.sent && `Welcome email sent to ${data.mailed.to}. If they cannot find it, ask them to look in their spam folder.`}</p>
      <div role="group" aria-label="Which people" className="view-switch admin-tabs">
        {([...Object.keys(MARKS), "team"] as (Mark | "team")[]).map((v) => <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>{v === "team" ? "Team" : MARKS[v]} ({count(v)})</button>)}
      </div>
      {ready && count(view) === 0 && <p className="admin-intro">None here.</p>}
      <ul className="applicants">
        {view === "team" && data.team.map((h) => (
          <li key={h.id} className="admin-group">
            <h2>{h.nickname ?? "No nickname yet"}</h2>
            <p><a href={`mailto:${h.email}`}>{h.email}</a></p>
            <p className="muted">On the team since {day(h.since)}{h.stars !== undefined && ` · ${t.badges[badgeFor(h.stars)]} badge, ${t.stars(h.stars)}`}</p>
            <Groups of={h.adoptions} />
            <div className="fan-actions">
              <div role="group" aria-label={`Role of ${h.email}`} className="view-switch role-switch">
                {ROLES.map((role) => <button key={role} type="button" disabled={busy} aria-pressed={h.role === role} onClick={() => h.role !== role && change({ id: h.id, role })}>{t.roles[role][0]}</button>)}
              </div>
              {h.adoptions.filter((a) => !a.yes).map((a) => <Button key={a.group} look="pink" disabled={busy} onClick={() => change({ id: h.id, group: a.group, yes: true })}>Give them {groupName(a.group)}<span className="vh">: {h.email}</span></Button>)}
              {h.adoptions.map((a) => <Button key={a.group} look="quiet" disabled={busy} onClick={() => change({ id: h.id, group: a.group, yes: false })}>{a.yes ? "Take back" : "Say no to"} {groupName(a.group)}<span className="vh">: {h.email}</span></Button>)}
              {welcome(h)}
              <Button look="quiet" disabled={busy} onClick={() => ask({ title: `Take ${h.nickname ?? h.email} off the team?`, text: "Their tools go away at once. You can add them again later.", yes: "Take off the team", go: () => change({ id: h.id, role: null }) })}>Take off the team<span className="vh">: {h.email}</span></Button>
            </div>
          </li>
        ))}
        {view !== "team" && shown.map((r) => (
          <li key={r.id} className="admin-group">
            <h2>{t.roles[r.role][0]}</h2>
            <p><a href={`mailto:${r.email}`}>{r.email}</a>{r.nickname && ` · ${r.nickname}`}</p>
            <p className="muted">{day(r.sentAt)} · {r.languages.map((l) => LANG_NAMES[l]).join(", ")}{r.helps.length > 0 && ` · ${r.helps.map((h) => t.helps[h]).join(", ")}`}</p>
            <Groups of={r.adoptions} />
            <p className="apply-text">{r.why}</p>
            <div className="fan-actions">
              {view === "yes" && (data.team.some((h) => h.id === r.id) ? <><span className="muted">On the team</span>{welcome(data.team.find((h) => h.id === r.id)!)}</> : <Button look="quiet" disabled={busy} onClick={() => change({ id: r.id, role: r.role })}>Add to the team<span className="vh">: {r.email}</span></Button>)}
              {(Object.keys(MARKS) as Mark[]).filter((v) => v !== view).map((v) => <Button key={v} look="quiet" disabled={busy} onClick={() => change({ id: r.id, mark: v })}>{v === "new" ? "Back to New" : MARKS[v]}<span className="vh"> for {r.email}</span></Button>)}
            </div>
          </li>
        ))}
      </ul>
      {question}
    </>
  );
}
