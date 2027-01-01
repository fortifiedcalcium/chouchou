"use client";

import { editedFacts } from "@/lib/fact-edits";
import { useEdits } from "@/lib/use-edits";
import { useLang } from "./lang";

/** A card with short facts. `about` is the page they are for. On a wide screen the first half is on the left. */
export function FactList({ title, facts: written, about }: { title: string; facts: string[]; about: string }) {
  const facts = editedFacts(useEdits(about.split("/")[0]), about, useLang(), written);
  if (facts.length === 0) return null;
  return (
    <section className="card fact-list">
      <h2>{title}</h2>
      <ul>{facts.map((fact, i) => <li key={fact} className={i === Math.ceil(facts.length / 2) - 1 ? "is-half" : undefined}>{fact}</li>)}</ul>
    </section>
  );
}
