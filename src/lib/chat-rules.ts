import type { Animal } from "@/components/art";
import type { Role } from "./team-rules";

// Shared by the browser and the server.
export const CHAT = { most: 500, page: 50, aMinute: 10 };
export type Writer = Role | "owner";
/** What the team sees of a message: a nickname and an animal at most, never a Google name or email. */
export type Message = { id: number; role: Writer; mine: boolean; name: string | null; animal: Animal | null; text: string; sentAt: number };

export function cleanMessage(x: unknown) {
  const text = typeof x === "string" ? x.normalize("NFC").replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n").trim() : "";
  return text && text.length <= CHAT.most ? text : null;
}
