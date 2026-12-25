// English lives at the plain addresses. Korean and Japanese have the same pages under /ko and /ja.
export const LANGS = ["en", "ko", "ja"] as const;
export type Lang = (typeof LANGS)[number];
export const LANG_NAMES: Record<Lang, string> = { en: "English", ko: "한국어", ja: "日本語" };

/** Where the visitor's choice is kept in their browser. */
export const LANG_KEY = "chouchou-lang";

export const isLang = (x: unknown): x is Lang => LANGS.includes(x as Lang);

/** "/groups" in Korean is "/ko/groups". The upload page exists only in English. */
export const inLang = (lang: Lang, path: string) => (lang === "en" || path.startsWith("/admin") ? path : path === "/" ? `/${lang}` : `/${lang}${path}`);

/** The opposite: "/ko/groups" is "/groups" in Korean. */
export function splitLang(path: string): { lang: Lang; path: string } {
  const [, first, ...rest] = path.split("/");
  return first === "ko" || first === "ja" ? { lang: first, path: `/${rest.join("/")}` } : { lang: "en", path };
}

/** Runs before the page is drawn, so people who chose a language get it from any link. */
export const chosenLangScript = `try{var s=localStorage.getItem("${LANG_KEY}"),p=location.pathname,m=/^\\/(ko|ja)(?=\\/|$)/.exec(p),r=m?p.slice(3)||"/":p;if(/^(en|ko|ja)$/.test(s)&&s!==(m?m[1]:"en")&&!/^\\/admin/.test(p))location.replace((s==="en"?r:"/"+s+(r==="/"?"":r))+location.search+location.hash)}catch(e){}`;

type Params<P> = { params: Promise<P> };
/** Turns a page made for [lang] into the English page at the plain address. */
export const inEnglish = <P extends { lang: string }, R>(page: (props: Params<P>) => R) =>
  ({ params }: Params<Omit<P, "lang">>) => page({ params: params.then((p) => ({ ...p, lang: "en" }) as P) });
