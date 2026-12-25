"use client";

import { Editable, MoreFacts, useEditing } from "./edit-page";
import { useWords } from "./lang";

/** A card with short facts and a link to where they came from. */
export function FactList({ title, facts, source }: { title: string; facts: string[]; source?: string }) {
  const t = useWords();
  const editing = useEditing();
  if (facts.length === 0 && !editing) return null;
  return (
    <section className="card fact-list">
      <h2>{title}</h2>
      <ul>{facts.map((fact) => <li key={fact}><Editable label={title} en="Fact" value={fact}>{fact}</Editable></li>)}</ul>
      <MoreFacts />
      {source && <p className="muted">{t.factsFrom} <a href={source}>Kprofiles</a></p>}
    </section>
  );
}
