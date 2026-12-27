"use client";

import { useEffect, useState } from "react";
import { Mascot } from "@/components/mascot";
import { type Lang, splitLang } from "@/lib/i18n/lang";
import "@fontsource/dela-gothic-one/latin-400.css";
import "@fontsource-variable/figtree/index.css";
import "./fonts/fonts.css";
import "./globals.css";

// The site's own words may be what failed, so this page brings its own: [while it recovers, title, hint, button].
const WORDS: Record<Lang, [string, string, string, string]> = {
  en: ["Loading…", "That did not load", "Check your connection and try again.", "Try again"],
  ko: ["불러오는 중…", "불러오지 못했어요", "인터넷 연결을 확인하고 다시 시도해 주세요.", "다시 시도"],
  ja: ["読み込み中…", "読み込めませんでした", "接続を確認して、もう一度お試しください。", "もう一度"],
  fil: ["Naglo-load…", "Hindi ito nag-load", "Tingnan ang koneksyon mo at subukan ulit.", "Subukan ulit"],
  id: ["Memuat…", "Gagal dimuat", "Periksa koneksimu dan coba lagi.", "Coba lagi"],
  es: ["Cargando…", "No se pudo cargar", "Revisa tu conexión e inténtalo de nuevo.", "Intentar de nuevo"],
  fr: ["Chargement…", "Le chargement a échoué", "Vérifie ta connexion et réessaie.", "Réessayer"],
};
const KEY = "chouchou-crash";

/** Shown when a page breaks, mostly because a file of it did not arrive. It gets a fresh page by itself, once a minute at most, and otherwise offers a button. */
export default function GlobalError({ error }: { error: Error }) {
  const [stuck, setStuck] = useState(false);
  const { lang } = splitLang(typeof location === "undefined" ? "/" : location.pathname);
  const [loading, title, hint, again] = WORDS[lang];
  useEffect(() => {
    console.error(error);
    let theme = "", last = 0;
    try { theme = localStorage.getItem("theme") ?? ""; last = Number(sessionStorage.getItem(KEY)); sessionStorage.setItem(KEY, String(Date.now())); } catch { last = Date.now(); }
    const dark = theme === "dark" || (theme !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    const timer = window.setTimeout(() => { if (Date.now() - last > 60_000) location.reload(); else setStuck(true); }, 300);
    return () => window.clearTimeout(timer);
  }, [error]);
  return (
    <html lang={lang}>
      <body>
        <title>Chouchou</title>
        <main className="crash" aria-busy={!stuck}>
          <Mascot size={160} mood={stuck ? "sad" : "happy"} />
          <h1 className="title">{stuck ? title : loading}</h1>
          {stuck && <><p>{hint}</p><button type="button" className="btn btn-pink" onClick={() => location.reload()}>{again}</button></>}
        </main>
      </body>
    </html>
  );
}
