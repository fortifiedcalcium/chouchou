import type { ReactNode } from "react";
import { readBlocks, type Run } from "@/lib/rich-text";

const words = (runs: Run[]) => runs.map((r, i) => (r.bold ? <b key={i}>{r.text}</b> : r.text));

/** Draws what was made in the text editor. */
export function RichText({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  let items: ReactNode[] = [];
  const endList = () => { if (items.length) parts.push(<ul key={parts.length}>{items}</ul>); items = []; };
  for (const { kind, runs } of readBlocks(text)) {
    if (kind === "item") { items.push(<li key={items.length}>{words(runs)}</li>); continue; }
    endList();
    parts.push(kind === "heading" ? <h3 key={parts.length}>{words(runs)}</h3> : <p key={parts.length}>{words(runs)}</p>);
  }
  endList();
  return <div className="rich-text">{parts}</div>;
}
