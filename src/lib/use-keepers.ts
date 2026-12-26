"use client";

import { useEffect, useState } from "react";
import type { Keepers } from "./adopt-rules";
import { patience } from "./waiting";

/** Who looks after each group. Undefined while loading, and when it could not be read. */
export function useKeepers() {
  const [keepers, setKeepers] = useState<Keepers>();
  useEffect(() => {
    let live = true;
    fetch("/api/keepers", { signal: patience() }).then((r) => (r.ok ? r.json() : undefined)).then((k) => live && setKeepers(k), () => {});
    return () => { live = false; };
  }, []);
  return keepers;
}
