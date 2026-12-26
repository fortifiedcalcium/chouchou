"use client";

import type { GroupCountry } from "@/lib/data";
import { valueIn } from "@/lib/i18n/names";
import { useLang } from "./lang";

// The flag files are named after the languages, because the globe menu came first.
const FLAGS: Record<GroupCountry, string> = { "South Korea": "ko", Philippines: "fil" };

/** Where a group is from: the flag, always with the country's name beside it. */
export function GroupFrom({ country }: { country: GroupCountry }) {
  return <p className="group-from"><img className="flag" src={`/flags/${FLAGS[country]}.svg`} alt="" width={28} height={21} />{valueIn(useLang(), country as string)}</p>;
}
