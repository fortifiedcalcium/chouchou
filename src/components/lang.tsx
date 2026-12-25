"use client";

import NextLink, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useId, useRef, useSyncExternalStore } from "react";
import { inLang, isLang, LANG_KEY, LANG_NAMES, LANGS, splitLang, type Lang } from "@/lib/i18n/lang";
import { words } from "@/lib/i18n/words";
import { useWait } from "@/lib/waiting";
import { Icon } from "./ui";

const Current = createContext<Lang>("en");
export const useLang = () => useContext(Current);
export const useWords = () => words[useLang()];

export const LangProvider = ({ lang, children }: { lang: Lang; children: React.ReactNode }) => <Current.Provider value={lang}>{children}</Current.Provider>;

const never = () => () => {};
function visitorsLang(): Lang {
  const { lang } = splitLang(window.location.pathname);
  if (lang !== "en") return lang;
  try {
    const chosen = localStorage.getItem(LANG_KEY);
    return isLang(chosen) ? chosen : "en";
  } catch {
    return "en";
  }
}

/** For the "not found" page, which is one page for every address. It works out the language after loading. */
export function GuessLang({ children }: { children: React.ReactNode }) {
  const lang = useSyncExternalStore(never, visitorsLang, () => "en" as const);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  return <LangProvider lang={lang}>{children}</LangProvider>;
}

/** Counts as waiting while its link is opening a page. */
function Opening() {
  useWait(useLinkStatus().pending ? "loading" : "done");
  return null;
}

/** A link that stays in the visitor's language. */
export function Link({ href, children, ...rest }: Omit<React.ComponentProps<typeof NextLink>, "href"> & { href: string }) {
  return <NextLink {...rest} href={inLang(useLang(), href)}>{children}<Opening /></NextLink>;
}

/** The address of this page without its language. */
export const usePath = () => splitLang(usePathname()).path;

function LangLinks({ onPick }: { onPick?: () => void }) {
  const current = useLang();
  const path = usePath();
  const remember = (link: HTMLAnchorElement, lang: Lang) => {
    link.search = window.location.search; // Keeps which fan card is open.
    try { localStorage.setItem(LANG_KEY, lang); } catch {}
    onPick?.();
  };
  // Plain links: the whole page changes, with its fonts.
  return LANGS.map((lang) => (
    <a key={lang} href={inLang(lang, path)} lang={lang} hrefLang={lang} aria-current={lang === current ? "true" : undefined} onClick={(e) => remember(e.currentTarget, lang)}>{LANG_NAMES[lang]}</a>
  ));
}

/** The globe button in the header. */
export function LangSwitch() {
  const t = useWords();
  const id = useId();
  const menu = useRef<HTMLDivElement>(null);
  return (
    <div className="lang-switch">
      <button type="button" className="btn btn-surface round" aria-label={`${t.language}: ${LANG_NAMES[useLang()]}`} popoverTarget={id}><Icon name="globe" /></button>
      <div ref={menu} id={id} popover="auto" className="lang-menu"><LangLinks onPick={() => menu.current?.hidePopover()} /></div>
    </div>
  );
}

export function LangRow() {
  return <nav aria-label={useWords().language} className="lang-row"><LangLinks /></nav>;
}
