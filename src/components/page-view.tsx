import type { ReactNode } from "react";
import { LANGS, type Lang } from "@/lib/i18n/lang";
import type { Words } from "@/lib/i18n/words";
import { albumSlot, type Album, type PageContent, type Texts } from "@/lib/page-rules";
import { Photo } from "./photo";
import { RichText } from "./rich-text";

/** In the reader's language, else in English, else in whichever there is. */
function pick(texts: Texts, lang: Lang) {
  const from = [lang, "en" as const, ...LANGS].find((l) => texts[l]);
  return from && <div lang={from === lang ? undefined : from}><RichText text={texts[from]!} /></div>;
}

/** Newest first. */
export const byYear = (albums: Album[]) => albums.toSorted((a, b) => b.year.localeCompare(a.year));

/** The text and albums someone wrote for a page. The same on the site and in the preview, where `coverOf` shows photos that are not on the site yet. */
export function PageView({ about, name, content, lang, t, coverOf }: { about: string; name: string; content: PageContent; lang: Lang; t: Words; coverOf?: (album: Album) => ReactNode }) {
  const story = pick(content.text, lang);
  const albums = byYear(content.albums);
  const source = content.source && <p className="muted">{t.pageSource}: <a href={content.source} rel="noopener nofollow">{new URL(content.source).hostname.replace(/^www\./, "")}</a></p>;
  return (
    <>
      {story && <section className="card fact-list story"><h2>{t.pageStory(name)}</h2>{story}{source}</section>}
      {albums.length > 0 && (
        <section className="card fact-list">
          <h2>{t.albums}</h2>
          <ul className="albums">
            {albums.map((a) => (
              <li key={a.id}>
                <div className="album-cover">{coverOf?.(a) ?? <Photo slot={albumSlot(about, a.id)} label={t.cover} alt={t.coverOf(a.title)} />}</div>
                <div><h3>{a.title}</h3><p className="muted">{[t.albumKinds[a.kind], a.year].filter(Boolean).join(" · ")}</p>{pick(a.text, lang)}</div>
              </li>
            ))}
          </ul>
          {!story && source}
        </section>
      )}
    </>
  );
}
