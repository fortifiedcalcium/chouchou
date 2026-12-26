"use client";

import { editedFacts } from "@/lib/fact-edits";
import { useEdits } from "@/lib/use-edits";
import { useLang, useWords } from "./lang";

/** A card with short facts and a link to where they came from. `about` is the page they are for. */
export function FactList({ title, facts: written, source, about }: { title: string; facts: string[]; source?: string; about: string }) {
  const t = useWords();
  const facts = editedFacts(useEdits(about.split("/")[0]), about, useLang(), written);
  if (facts.length === 0) return null;
  return (
    <section className="card fact-list">
      <h2>{title}</h2>
      <ul>{facts.map((fact) => <li key={fact}>{fact}</li>)}</ul>
      {source && <p className="muted">{t.factsFrom} <a href={source}>Kprofiles</a></p>}
    </section>
  );
}
