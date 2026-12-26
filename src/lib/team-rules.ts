import type { Animal } from "@/components/art";
import type { Adoption } from "./adopt-rules";
import type { ROLES } from "./apply-rules";
import { groups, photoSlots } from "./data";
import type { Credit } from "./milestone-rules";
import { isItem } from "./saved-rules";

// Shared by the browser and the server.
export type Role = (typeof ROLES)[number];
export const KINDS = ["fact", "mistake", "translation"] as const;
export type Kind = (typeof KINDS)[number] | "photo";
export const TEXT = { min: 10, max: 1000 };
export const MOST_WAITING = 50;

/** `about` is a photo space, a group, a member, or "site" for everything else. */
export type Suggestion = { id: string; kind: Kind; about: string; text: string; source: string; state: "waiting" | "used" | "no"; sentAt: number };
/** What a moderator or the owner sees of a nickname. `locked` means only the owner can show it again. */
export type NameRow = { id: string; nickname: string; animal: Animal; hidden: boolean; locked: boolean };
export type Team = { role: "moderator"; names: NameRow[] } | { role: "contributor"; sent: Suggestion[]; adoption: Adoption | null; credits: Credit[]; named: boolean };

export const cleanText = (x: unknown) => {
  const text = typeof x === "string" ? x.normalize("NFC").replace(/\r\n?/g, "\n").trim() : "";
  return text.length >= TEXT.min && text.length <= TEXT.max ? text : null;
};
/** An https link, "" for none, or null if it is something else. */
export function cleanLink(x: unknown) {
  if (typeof x !== "string" || x.length > 500) return null;
  if (!x.trim()) return "";
  try {
    const url = new URL(x.trim());
    return url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}
export const isSlot = (x: unknown): x is string => photoSlots.some((p) => p.slot === x);

/** Returns a checked idea, or null. A new fact needs a link, so it can be looked up. */
export function cleanIdea(x: unknown): Pick<Suggestion, "kind" | "about" | "text" | "source"> | null {
  const o = (typeof x === "object" && x !== null ? x : {}) as Record<string, unknown>;
  const kind = KINDS.find((k) => k === o.kind);
  const text = cleanText(o.text);
  const source = cleanLink(o.source);
  const about = o.about === "site" || groups.some((g) => g.slug === o.about) || isItem("stickers", o.about) ? (o.about as string) : null;
  if (!kind || !text || source === null || !about || (kind === "fact" && !source)) return null;
  return { kind, about, text, source };
}
