"use client";

import NextLink, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { createContext, startTransition, use, useContext, useEffect, useId, useRef, useState } from "react";
import { inLang, isLang, LANG_KEY, LANG_NAMES, LANGS, splitLang, type Lang } from "@/lib/i18n/lang";
import { en, type Words } from "@/lib/i18n/words/en";
import { useWait } from "@/lib/waiting";
import { Icon } from "./ui";

// English is always there. Each other language is a file of its own, so a phone downloads only the one it needs.
const files: Record<Exclude<Lang, "en">, () => Promise<Words>> = {
  ko: () => import("@/lib/i18n/words/ko").then((m) => m.ko),
  ja: () => import("@/lib/i18n/words/ja").then((m) => m.ja),
  fil: () => import("@/lib/i18n/words/fil").then((m) => m.fil),
  id: () => import("@/lib/i18n/words/id").then((m) => m.id),
  es: () => import("@/lib/i18n/words/es").then((m) => m.es),
  fr: () => import("@/lib/i18n/words/fr").then((m) => m.fr),
};
const loaded: Partial<Record<Lang, Promise<Words>>> = {};
const load = (lang: Exclude<Lang, "en">) => (loaded[lang] ??= files[lang]());

const Current = createContext<{ lang: Lang; words: Words }>({ lang: "en", words: en });
export const useLang = () => useContext(Current).lang;
export const useWords = () => useContext(Current).words;
/** The words of another language, to show its page in the editor. */
export function useWordsOf(lang: Lang): Words {
  const own = useContext(Current);
  return lang === own.lang ? own.words : lang === "en" ? en : use(load(lang));
}

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const words = lang === "en" ? en : use(load(lang));
  return <Current.Provider value={{ lang, words }}>{children}</Current.Provider>;
}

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
  const [lang, setLang] = useState<Lang>("en");
  useEffect(() => startTransition(() => setLang(visitorsLang())), []);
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
    <a key={lang} href={inLang(lang, path)} lang={lang} hrefLang={lang} aria-current={lang === current ? "true" : undefined} onClick={(e) => remember(e.currentTarget, lang)}><img src={`/flags/${lang}.svg`} alt="" width={28} height={21} className="flag" />{LANG_NAMES[lang]}</a>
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
