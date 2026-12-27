import { isCode } from "./fan-rules";

// Shared by the browser and the server.
export const TOPICS = ["photo", "fact", "fan", "other"] as const;
export const MESSAGE = { min: 10, max: 1000 };
/** Anyone can write without an account, so there is a limit for everyone together: it keeps a flood out of the database. `waiting` counts messages the owner has not marked as done. */
export const MOST = { aDay: 200, waiting: 1000, bytes: 10_000 };

export type Message = { kind: (typeof TOPICS)[number]; /** The code of the fan card it is about, or "". */ card: string; text: string; /** Where to answer, or "". */ email: string };
/** What the owner sees. */
export type SentMessage = Message & { id: string; done: boolean; sentAt: number; /** The nickname on that card now, if it still exists. */ nickname: string | null };

/** Returns a checked message, or what is wrong with it. */
export function cleanMessage(x: unknown): Message | { problem: "text" | "email" } | null {
  const o = (typeof x === "object" && x !== null ? x : {}) as Record<string, unknown>;
  const kind = TOPICS.find((k) => k === o.kind);
  if (!kind || typeof o.text !== "string" || typeof o.email !== "string") return null;
  const text = o.text.trim();
  const email = o.email.trim();
  if (text.length < MESSAGE.min || text.length > MESSAGE.max) return { problem: "text" };
  if (email && (email.length > 254 || !/^[^\s@<>?&"',;:]+@[^\s@<>?&"',;:]+\.[^\s@<>?&"',;:]+$/.test(email))) return { problem: "email" };
  return { kind, card: kind === "fan" && isCode(o.card) ? o.card : "", text, email };
}
