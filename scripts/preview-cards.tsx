// What the link preview pictures look like. scripts/previews.mjs turns them into files.
import { renderToStaticMarkup } from "react-dom/server";
import { AnimalFace, STAR_24, type Animal } from "@/components/art";
import { Mascot } from "@/components/mascot";
import type { Group } from "@/lib/data";
import { LANGS } from "@/lib/i18n/lang";
import { groupsIn } from "@/lib/i18n/names";
import { words } from "@/lib/i18n/words";
import { PREVIEW } from "@/lib/preview-image";

export { PREVIEW };

const css = `
body { width: ${PREVIEW.width}px; height: ${PREVIEW.height}px; overflow: hidden; padding: 24px; background: var(--ring); }
main { position: relative; height: 100%; padding: 40px 56px; border-radius: 56px; background: var(--tint); overflow: hidden; display: flex; flex-direction: column; }
.logo { width: 280px; display: block; }
.crowd { position: relative; z-index: 1; }
.bit { position: absolute; fill: var(--ring); opacity: 0.55; }
h1 { margin: auto 0 20px; max-width: 760px; font: 400 128px/1.15 var(--display); white-space: nowrap; }
p { max-width: 720px; font-size: 32px; line-height: 1.35; font-weight: 600; text-wrap: balance; word-break: keep-all; }
.mascot { position: absolute; right: 48px; top: 36px; }
.crowd { display: flex; gap: 16px; margin-top: 36px; }
.crowd span { display: grid; place-items: center; width: 100px; height: 100px; border-radius: 50%; background: var(--surface); }
.crowd:has(> :nth-child(10)) { gap: 8px; } .crowd:has(> :nth-child(10)) span { flex: none; width: 72px; height: 72px; } .crowd:has(> :nth-child(10)) svg { width: 52px; height: 52px; }
.main { align-items: flex-start; justify-content: center; }
.main .mascot { top: 88px; }
.main h1 { margin: 32px 0 20px; max-width: 640px; }
.main p { max-width: 600px; }
.home .logo { width: 600px; margin-bottom: 36px; }
.home p { font-size: 40px; }
`;

const bits = [[1080, 30, 48], [700, 48, 36], [1060, 520, 40]];

type Look = { className: string; ring: string; tint: string; title?: string; line: string; hat?: boolean; mood?: "happy" | "love" | "wink"; crowd?: Animal[]; star: number };

export function cards(root: string) {
  const page = (lang: string, { className, ring, tint, title, line, hat, mood, crowd, star }: Look) => `<!doctype html>${renderToStaticMarkup(
    <html lang={lang} data-theme="light">
      <head>
        <meta charSet="utf-8" />
        {["node_modules/@fontsource/dela-gothic-one/latin-400.css", "node_modules/@fontsource-variable/figtree/index.css", "src/app/fonts/fonts.css", "src/app/globals.css"].map((file) => <link key={file} rel="stylesheet" href={`${root}${file}`} />)}
        <style dangerouslySetInnerHTML={{ __html: css }} />
      </head>
      <body style={{ "--ring": ring, "--tint": tint } as React.CSSProperties}>
        <main className={className}>
          {bits.map(([left, top, size]) => <svg key={left} className="bit" viewBox="0 0 24 24" width={size} height={size} style={{ left, top }}><path d={STAR_24} /></svg>)}
          <img className="logo" src={`${root}public/logo.svg`} alt="" />
          {title && <h1>{title}</h1>}
          <p>{line}</p>
          {crowd && <div className="crowd">{crowd.map((animal, i) => <span key={i}><AnimalFace animal={animal} size={72} /></span>)}</div>}
          <Mascot size={star} hat={hat} mood={mood} />
        </main>
      </body>
    </html>,
  )}`;

  return LANGS.flatMap((lang) => {
    const t = words[lang];
    const pink = { ring: "var(--pink)", tint: "var(--bg)" };
    const group = (g: Group) => ({ lang, name: g.slug, html: page(lang, { className: "group", ring: g.ring, tint: g.tint, title: g.name, line: g.about, crowd: g.members.map((m) => m.animal), star: 300 }) });
    return [
      { lang, name: "home", html: page(lang, { className: "main home", ...pink, line: t.tagline, star: 420 }) },
      { lang, name: "birthdays", html: page(lang, { className: "main", ...pink, title: t.birthdays, line: t.previewBirthdays, hat: true, star: 420 }) },
      { lang, name: "stickers", html: page(lang, { className: "main", ...pink, title: t.stickers, line: t.previewStickers, mood: "wink", star: 420 }) },
      { lang, name: "poll", html: page(lang, { className: "main", ...pink, title: t.poll, line: t.voteForFavorite, mood: "love", star: 420 }) },
      ...groupsIn(lang).map(group),
    ];
  });
}
