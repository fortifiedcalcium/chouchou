"use client";

import { useSearchParams } from "next/navigation";
import { MyCard } from "./my-card";
import { TheirCard } from "./their-card";

/** Your own card, or with ?id= the card behind that code. */
export function Fan() {
  const code = useSearchParams().get("id");
  return code ? <TheirCard key={code} code={code} /> : <MyCard />;
}
