import { groups, isFull, memberId } from "./data";

// Shared by the browser and the server.
export const LISTS = ["follows", "stickers", "reminders"] as const;
export type ListName = (typeof LISTS)[number];
export type Saved = Record<ListName, string[]> & { vote: string | null };
export const NOTHING: Saved = { follows: [], stickers: [], reminders: [], vote: null };

export type Change = { list: ListName; item: string; on: boolean } | { vote: string | null } | { merge: Saved };
export type Me = { login: boolean; user: { name: string; email: string } | null; saved: Saved | null };

const groupIds = new Set(groups.map((g) => g.slug));
const memberIds = new Set(groups.filter(isFull).flatMap((g) => g.profile.members.map((m) => memberId(g, m))));

export const isItem = (list: ListName, x: unknown): x is string => typeof x === "string" && (list === "follows" ? groupIds : memberIds).has(x);

/** Turns anything into a valid Saved, leaving out what the site does not know. */
export function cleanSaved(x: unknown): Saved {
  const o = (typeof x === "object" && x !== null ? x : {}) as Record<string, unknown>;
  const list = (name: ListName) => (Array.isArray(o[name]) ? [...new Set(o[name].filter((i) => isItem(name, i)))] : []);
  return { follows: list("follows"), stickers: list("stickers"), reminders: list("reminders"), vote: isItem("stickers", o.vote) ? o.vote : null };
}

/** Returns a checked change, or null if it is not one. */
export function cleanChange(x: unknown): Change | null {
  if (typeof x !== "object" || x === null) return null;
  const o = x as Record<string, unknown>;
  if ("merge" in o) return { merge: cleanSaved(o.merge) };
  if ("vote" in o) return o.vote === null || isItem("stickers", o.vote) ? { vote: o.vote } : null;
  const list = LISTS.find((l) => l === o.list);
  return list && isItem(list, o.item) && typeof o.on === "boolean" ? { list, item: o.item, on: o.on } : null;
}
