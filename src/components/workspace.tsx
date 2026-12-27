"use client";

import type { ReactNode } from "react";
import { LangSwitch, usePath, useWords } from "./lang";
import { ThemeSwitch } from "./site";
import { ButtonLink, Icon, type IconName } from "./ui";

const WORKSPACES = ["/admin", "/team"];
/** The owner's and the team's pages have their own frame, without the website's menus and footer. */
export const useInWorkspace = () => WORKSPACES.includes(usePath());

/** Shows its content on the website only. */
export function OnSite({ children }: { children: ReactNode }) {
  return useInWorkspace() ? null : children;
}

/** The slim bar on top of a workspace: the logo, language, light or dark, and the way back. */
export function WorkBar() {
  const t = useWords();
  const path = usePath();
  if (!WORKSPACES.includes(path)) return null;
  return (
    <header className="work-bar">
      <img src="/logo-small.svg" alt="Chouchou" />
      <div className="site-tools">
        {path !== "/admin" && <LangSwitch />}
        <ThemeSwitch />
        <ButtonLink href="/"><Icon name="left" />{t.workBack}</ButtonLink>
      </div>
    </header>
  );
}

export type Tool<Id extends string> = { id: Id; label: string; icon: IconName; /** How many things wait there. */ count?: number };

/** One workspace: who you are, your tools in one list, and the tool that is open. */
export function Workspace<Id extends string>({ role, tools, open, onOpen, children }: { role: string; tools: Tool<Id>[]; open: Id; onOpen: (id: Id) => void; children: ReactNode }) {
  return (
    <div className="work">
      <nav className="work-tools" aria-label={role}>
        <p className="team-role">{role}</p>
        <ul>{tools.map((x) => <li key={x.id}><button type="button" aria-current={x.id === open ? "page" : undefined} onClick={() => onOpen(x.id)}><Icon name={x.icon} size={24} stroke={2.5} /><span>{x.label}{Boolean(x.count) && <b className="work-count">{x.count}<span className="vh"> new</span></b>}</span></button></li>)}</ul>
      </nav>
      <div className="work-open">
        <h1 className="title">{tools.find((x) => x.id === open)?.label}</h1>
        {children}
      </div>
    </div>
  );
}
