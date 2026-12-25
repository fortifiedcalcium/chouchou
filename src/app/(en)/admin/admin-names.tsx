"use client";

import { useEffect, useState } from "react";
import { FanNames } from "@/components/fan-names";
import type { NameRow } from "@/lib/team-rules";
import { during } from "@/lib/waiting";
import { askAdmin, PROBLEM } from "./ask";

export function AdminNames({ adminKey }: { adminKey: string }) {
  const [names, setNames] = useState<NameRow[]>();
  const [problem, setProblem] = useState("");
  useEffect(() => {
    during(askAdmin<{ names: NameRow[] }>(adminKey, "fans")).then((d) => setNames(d.names), () => setProblem(PROBLEM));
  }, [adminKey]);
  if (!names) return <p role="alert" className="is-problem">{problem}</p>;
  return <FanNames owner names={names} onHide={async (id, hidden) => setNames((await during(askAdmin<{ names: NameRow[] }>(adminKey, "fans", { id, hidden }))).names)} />;
}
