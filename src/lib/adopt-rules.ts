import type { Animal } from "@/components/art";
import { groups } from "./data";

// Shared by the browser and the server.
/** The group someone asked to look after. `yes` once the owner agreed, `credit` if their nickname may show. */
export type Adoption = { group: string; credit: boolean; yes: boolean };
/** Who looks after each group, for everyone to see. Null when they did not want their nickname shown, or it is hidden. */
export type Keepers = Record<string, { nickname: string; animal: Animal } | null>;

/** Returns a checked wish, or null for none or something unknown. */
export function cleanAdoption(x: unknown): Pick<Adoption, "group" | "credit"> | null {
  const o = (typeof x === "object" && x !== null ? x : {}) as Record<string, unknown>;
  const group = groups.find((g) => g.slug === o.group)?.slug;
  return group ? { group, credit: o.credit === true } : null;
}
