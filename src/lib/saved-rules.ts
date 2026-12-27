import type { Badge } from "./milestone-rules";
import { everyone, groups, memberId } from "./data";
import type { Face } from "./fan-rules";

// Shared by the browser and the server.
export const LISTS = ["follows", "stickers", "reminders"] as const;
export type ListName = (typeof LISTS)[number];
/** `votes` holds one member per group, as { twice: "twice/momo" }. */
export type Saved = Record<ListName, string[]> & { votes: Record<string, string> };
export const NOTHING: Saved = { follows: [], stickers: [], reminders: [], votes: {} };

export type Change = { list: ListName; item: string; on: boolean } | { group: string; vote: string | null } | { merge: Saved };
export type Me = { login: boolean; user: { name: string; email: string } | null; saved: Saved | null; /** Friend requests waiting for an answer. */ asks: number; /** The dressed-up animal for the account button. Null without a fan card. */ face: Face | null; /** Set for people the owner added to the team. */ team: "moderator" | "contributor" | null; /** Of a contributor. */ badge: Badge | null };

const groupIds = new Set(groups.map((g) => g.slug));
const memberIds = new Set(everyone.map(({ group, member }) => memberId(group, member)));

export const isItem = (list: ListName, x: unknown): x is string => typeof x === "string" && (list === "follows" ? groupIds : memberIds).has(x);

const isVote = (group: string, x: unknown): x is string => isItem("stickers", x) && x.startsWith(`${group}/`);

/** Turns anything into a valid Saved, leaving out what the site does not know. */
export function cleanSaved(x: unknown): Saved {
  const o = (typeof x === "object" && x !== null ? x : {}) as Record<string, unknown>;
  const list = (name: ListName) => (Array.isArray(o[name]) ? [...new Set(o[name].filter((i) => isItem(name, i)))] : []);
  const picked = Object.entries(typeof o.votes === "object" && o.votes !== null ? o.votes : {});
  const votes = Object.fromEntries(picked.filter((v): v is [string, string] => isVote(v[0], v[1])));
  return { follows: list("follows"), stickers: list("stickers"), reminders: list("reminders"), votes };
}

/** Returns a checked change, or null if it is not one. */
export function cleanChange(x: unknown): Change | null {
  if (typeof x !== "object" || x === null) return null;
  const o = x as Record<string, unknown>;
  if ("merge" in o) return { merge: cleanSaved(o.merge) };
  if ("vote" in o) {
    const { group, vote } = o;
    if (typeof group !== "string" || !groupIds.has(group)) return null;
    return vote === null || isVote(group, vote) ? { group, vote } : null;
  }
  const list = LISTS.find((l) => l === o.list);
  return list && isItem(list, o.item) && typeof o.on === "boolean" ? { list, item: o.item, on: o.on } : null;
}
