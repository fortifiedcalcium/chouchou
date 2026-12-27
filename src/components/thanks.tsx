"use client";

import { useEffect, useState } from "react";
import type { Thanked } from "@/lib/thanks";
import { patience } from "@/lib/waiting";
import { AnimalFace } from "./art";
import { Seal } from "./badge";
import { useWords } from "./lang";

/** At the end of a group or member page: the contributors who helped with it. Nothing when nobody did. */
export function Thanks({ about }: { about: string }) {
  const t = useWords();
  const [people, setPeople] = useState<Thanked[]>([]);
  useEffect(() => {
    let live = true;
    fetch(`/api/thanks?about=${encodeURIComponent(about)}`, { signal: patience() }).then((r) => (r.ok ? r.json() : [])).then((p) => live && setPeople(p), () => {});
    return () => { live = false; };
  }, [about]);
  if (!people.length) return null;
  return (
    <section className="thanks">
      <h2>{t.thanks}</h2>
      <ul>{people.map((p, i) => <li key={i}><AnimalFace animal={p.animal} size={32} />{p.nickname}<Seal badge={p.badge} size={20} named /></li>)}</ul>
    </section>
  );
}
