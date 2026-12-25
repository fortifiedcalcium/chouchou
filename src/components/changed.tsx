import { Fragment } from "react";
import type { Words } from "@/lib/i18n/words";
import { compare, readChange } from "@/lib/changes";

/** Old words crossed out, new words highlighted. The same look on the pages, in the tools and on /admin. */
export function Changed({ old, now, t }: { old: string; now: string; t: Words }) {
  return (
    <span className="changed">
      <span className="vh">{[old && `${t.changeOld}: ${old}`, now ? `${t.changeNew}: ${now}` : t.changeGone].filter(Boolean).join(". ")}</span>
      <span aria-hidden="true">
        {compare(old, now).map((p, i) => {
          if (p.kind === "same") return p.text;
          const Tag = p.kind === "old" ? "del" : "ins";
          // Spaces at the ends stay outside the color.
          return <Fragment key={i}>{/^\s/.test(p.text) && " "}<Tag>{p.text.trim()}</Tag>{/\S\s+$/.test(p.text) && " "}</Fragment>;
        })}
      </span>
    </span>
  );
}

/** What someone sent. A change made on a page shows as one, anything else as plain text. */
export function SentText({ text, t }: { text: string; t: Words }) {
  const change = readChange(text);
  if (!change) return <p className="apply-text">{text}</p>;
  return <><p className="muted">{change.en} ({change.page})</p><p className="apply-text"><Changed old={change.old} now={change.now} t={t} /></p></>;
}
