// English lives at the plain addresses. Every other language has the same pages under its own code, such as /ko.
// To add a language: its code here, a file in words/, facts in facts.<code>.ts, names.ts, the two legal pages and a flag in public/flags.
export const LANGS = ["en", "ko", "ja", "fil", "id", "es", "fr"] as const;
export type Lang = (typeof LANGS)[number];
export const LANG_NAMES: Record<Lang, string> = { en: "English", ko: "한국어", ja: "日本語", fil: "Filipino", id: "Bahasa Indonesia", es: "Español", fr: "Français" };
export type Other = Exclude<Lang, "en">;
/** Every language with an address of its own. */
export const OTHERS = LANGS.filter((l): l is Other => l !== "en");

/** Where the visitor's choice is kept in their browser. */
export const LANG_KEY = "chouchou-lang";

export const isLang = (x: unknown): x is Lang => LANGS.includes(x as Lang);

/** "/groups" in Korean is "/ko/groups". The upload page exists only in English. */
export const inLang = (lang: Lang, path: string) => (lang === "en" || path.startsWith("/admin") ? path : path === "/" ? `/${lang}` : `/${lang}${path}`);

/** The opposite: "/ko/groups" is "/groups" in Korean. */
export function splitLang(path: string): { lang: Lang; path: string } {
  const [, first, ...rest] = path.split("/");
  return isLang(first) && first !== "en" ? { lang: first, path: `/${rest.join("/")}` } : { lang: "en", path };
}

/** Runs before the page is drawn, so people who chose a language get it from any link. */
export const chosenLangScript = `try{var s=localStorage.getItem("${LANG_KEY}"),p=location.pathname,m=/^\\/(${OTHERS.join("|")})(?=\\/|$)/.exec(p),r=m?p.slice(m[0].length)||"/":p;if(/^(${LANGS.join("|")})$/.test(s)&&s!==(m?m[1]:"en")&&!/^\\/admin/.test(p))location.replace((s==="en"?r:"/"+s+(r==="/"?"":r))+location.search+location.hash)}catch(e){}`;

type Params<P> = { params: Promise<P> };
/** Turns a page made for [lang] into the English page at the plain address. */
export const inEnglish = <P extends { lang: string }, R>(page: (props: Params<P>) => R) =>
  ({ params }: Params<Omit<P, "lang">>) => page({ params: params.then((p) => ({ ...p, lang: "en" }) as P) });

/** "A, B and C", the way a language writes it. */
export const listOf = (lang: Lang, items: string[]) => new Intl.ListFormat(lang).format(items);
