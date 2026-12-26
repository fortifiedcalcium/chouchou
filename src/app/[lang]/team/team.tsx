"use client";

import { useEffect, useState } from "react";
import { FanNames } from "@/components/fan-names";
import { useLang, useWords } from "@/components/lang";
import { Mascot } from "@/components/mascot";
import { Button, ButtonLink } from "@/components/ui";
import { inLang } from "@/lib/i18n/lang";
import { signIn, useAccount, useWaitForAccount } from "@/lib/saved";
import type { Team } from "@/lib/team-rules";
import { during, patience, useWait } from "@/lib/waiting";
import { PageEditor, type Desk } from "@/components/page-editor";
import { TeamChat } from "@/components/team-chat";
import { Workspace, type Tool } from "@/components/workspace";
import { Contribute } from "./contribute";
import { Milestones } from "./milestones";

const DESK: Desk = { by: "contributor", where: "/api/team/pages" };
type View = "pages" | "send" | "miles" | "names" | "chat";

async function ask(body?: object): Promise<Team | null> {
  const response = await fetch("/api/team", { signal: patience(), ...(body && { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }) });
  if (response.status === 403) return null; // Not on the team, or not any more.
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

/** The workplace of moderators and contributors. Each sees only what their role needs. */
export function TeamPage() {
  const lang = useLang();
  const t = useWords();
  const { me } = useAccount();
  const [team, setTeam] = useState<Team | null>(); // Undefined while loading, null for people who are not on the team.
  const [failed, setFailed] = useState(false);
  const [turn, setTurn] = useState(0);
  const [problem, setProblem] = useState("");
  const [chosen, setView] = useState<View>();
  const email = me?.user?.email;

  useEffect(() => {
    if (!email) return;
    let live = true;
    ask().then((x) => live && setTeam(x), () => live && setFailed(true));
    return () => { live = false; };
  }, [email, turn]);
  useWaitForAccount();
  useWait(!email || team !== undefined ? "done" : failed ? "failed" : "loading", () => { setFailed(false); setTurn((n) => n + 1); });

  if (email && team) {
    const tools: Tool<View>[] = team.role === "moderator"
      ? [{ id: "names", label: t.namesTitle, icon: "shield" }, { id: "chat", label: t.chatTitle, icon: "chat" }]
      : [{ id: "pages", label: t.pageTitle, icon: "pencil" }, { id: "send", label: t.sendTitle, icon: "flag" }, { id: "miles", label: t.miles, icon: "star" }, { id: "chat", label: t.chatTitle, icon: "chat" }];
    const view = chosen ?? tools[0].id;
    return (
      <Workspace role={t.roles[team.role][0]} tools={tools} open={view} onOpen={setView}>
        {view === "chat" ? <TeamChat where="/api/team/chat" />
          : team.role === "moderator" ? <FanNames names={team.names} onHide={async (id, hidden) => setTeam(await during(ask({ id, hidden })))} />
          : view === "pages" ? <PageEditor desk={DESK} facts={{ by: "contributor", sent: team.sent, onSent: async () => setTeam(await ask()) }} />
          : view === "miles" ? <Milestones adoption={team.adoption} credits={team.credits} />
          : <Contribute sent={team.sent} onIdea={async (idea) => setTeam(await ask(idea))} />}
      </Workspace>
    );
  }
  const waiting = !me || (Boolean(email) && team === undefined);
  return (
    <div className="account" aria-busy={waiting}>
      <Mascot size={150} />
      <h1 className="title">{t.team}</h1>
      <p role="alert" className="account-problem">{problem}</p>
      {me && !me.user && (
        <>
          <p>{me.login ? t.teamSignIn : t.signInNotReady}</p>
          {me.login && <Button look="pink" onClick={() => { setProblem(""); during(signIn(inLang(lang, "/team"))).catch(() => setProblem(t.didNotWork)); }}>{t.signInGoogle}</Button>}
        </>
      )}
      {email && team === null && <><p>{t.teamNotYet}</p><ButtonLink look="pink" href="/apply">{t.apply}</ButtonLink></>}
    </div>
  );
}
