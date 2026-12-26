"use client";

import { useEffect, useState } from "react";
import type { FactEdit } from "./fact-edits";
import { patience } from "./waiting";

const NONE: FactEdit[] = [];
const asked = new Map<string, Promise<FactEdit[]>>();
/** Several parts of a page want the same list, so it is asked for once. */
function ask(group: string) {
  let answer = asked.get(group);
  if (!answer) {
    answer = fetch(`/api/facts?group=${group}`, { signal: patience() }).then((r) => (r.ok ? r.json() : NONE)).catch(() => NONE);
    asked.set(group, answer);
    setTimeout(() => asked.delete(group), 60_000);
  }
  return answer;
}

/** The facts the owner changed for a group. The pages are made ahead of time, so these arrive a moment later. */
export function useEdits(group: string): FactEdit[] {
  const [edits, setEdits] = useState(NONE);
  useEffect(() => {
    let live = true;
    ask(group).then((e) => live && setEdits(e));
    return () => { live = false; };
  }, [group]);
  return edits;
}
