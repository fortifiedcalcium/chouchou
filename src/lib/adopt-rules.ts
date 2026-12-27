import type { Animal } from "@/components/art";
import { groups } from "./data";
import type { Badge } from "./milestone-rules";

// Shared by the browser and the server.
/** A group someone asked to look after. `yes` once the owner agreed. */
export type Adoption = { group: string; yes: boolean };
/** The groups someone wants to look after, and whether their nickname may show on those pages. */
export type Wish = { groups: string[]; credit: boolean };
/** Your groups, as the server knows them. */
export type Adoptions = { list: Adoption[]; credit: boolean };
/** Who looks after each group, for everyone to see. Null for someone who did not want their nickname shown, or whose nickname is hidden. */
export type Keepers = Record<string, ({ nickname: string; animal: Animal; badge: Badge } | null)[]>;

export const NO_GROUPS: Adoptions = { list: [], credit: false };
export const wishOf = ({ list, credit }: Adoptions): Wish => ({ groups: list.map((a) => a.group), credit });

/** Returns a checked wish with each group once, or null if part of it is unknown. No groups is fine. */
export function cleanWish(x: unknown): Wish | null {
  const o = (typeof x === "object" && x !== null ? x : {}) as Record<string, unknown>;
  if (!Array.isArray(o.groups) || !o.groups.every((slug) => groups.some((g) => g.slug === slug))) return null;
  return { groups: groups.map((g) => g.slug).filter((slug) => (o.groups as string[]).includes(slug)), credit: o.credit === true };
}
