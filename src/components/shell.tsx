import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "next-themes";
import "@fontsource/dela-gothic-one/latin-400.css";
import "@fontsource-variable/figtree";
import "@/app/fonts/fonts.css";
import "@/app/globals.css";
import { Footer } from "./footer";
import { GuessLang, LangProvider } from "./lang";
import { Loading } from "./loading";
import { Notice } from "./notice";
import { ScallopCutout } from "./photo";
import { BottomMenu, Header, Problem, Sky } from "./site";
import { Season } from "./season";
import { OnSite, WorkBar } from "./workspace";
import { chosenLangScript, inLang, LANGS, type Lang } from "@/lib/i18n/lang";
import { words } from "@/lib/i18n/words";
import { recoverScript } from "@/lib/recover";
import { seasonScript } from "@/lib/season";
import { turnScript } from "@/lib/week";
import { visitCounterScript } from "@/lib/visit-counter";
import { earlyPhotosScript } from "@/lib/early-photos";
import { groups } from "@/lib/data";
import { PREVIEW, previewImage } from "@/lib/preview-image";
import { SITE } from "@/lib/seo";

export const siteViewport: Viewport = { viewportFit: "cover" };

export const siteMetadata = (lang: Lang): Metadata => ({
  metadataBase: new URL(SITE),
  // The name under the icon (src/app/apple-icon.png) when someone adds the site to their home screen.
  appleWebApp: { capable: false, title: "Chouchou" },
  title: { default: `Chouchou | ${words[lang].seo.home}`, template: "%s | Chouchou" },
  description: words[lang].seo.homeText(words[lang].listed(groups.slice(0, 4).map((g) => g.name))),
});

const LOCALES: Record<Lang, string> = { en: "en_US", ko: "ko_KR", ja: "ja_JP", fil: "fil_PH", id: "id_ID", es: "es_ES", fr: "fr_FR" };

/** A page's title, what a shared link shows, and where to find the same page in the other languages. */
export const pageMetadata = (lang: Lang, path: string, title?: string, description?: string): Metadata => ({
  ...(title && { title }),
  ...(description && { description }),
  // The preview takes over the title and description.
  openGraph: { type: "website", siteName: "Chouchou", locale: LOCALES[lang], url: inLang(lang, path), images: [{ url: previewImage(lang, path), ...PREVIEW, alt: "" }] },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: inLang(lang, path), languages: { ...Object.fromEntries(LANGS.map((l) => [l, inLang(l, path)])), "x-default": path } },
});

/** Everything around a page. Each language has its own, so the page says which language it is in from the start. */
export function Shell({ lang, children }: { lang: Lang | "guess"; children: React.ReactNode }) {
  const site = (
    <ThemeProvider attribute="data-theme">
      <div className="page">
        <OnSite><Sky /><Season /></OnSite>
        <ScallopCutout />
        <OnSite><Header /></OnSite>
        <WorkBar />
        {children}
        <OnSite><Footer /></OnSite>
        <Problem />
        <Notice />
        <Loading />
        <OnSite><BottomMenu /></OnSite>
      </div>
    </ThemeProvider>
  );
  return (
    <html lang={lang === "guess" ? "en" : lang} suppressHydrationWarning>
      <head>
        {lang !== "guess" && <script dangerouslySetInnerHTML={{ __html: chosenLangScript }} />}
        <script dangerouslySetInnerHTML={{ __html: seasonScript + recoverScript }} />
        <script dangerouslySetInnerHTML={{ __html: visitCounterScript }} />
      </head>
      <body>
        {lang === "guess" ? <GuessLang>{site}</GuessLang> : <LangProvider lang={lang}>{site}</LangProvider>}
        <script dangerouslySetInnerHTML={{ __html: turnScript + earlyPhotosScript }} />
      </body>
    </html>
  );
}
