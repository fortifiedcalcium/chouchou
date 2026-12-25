import type { Animal } from "@/components/art";

// Shared by the browser and the server.
export const ANIMALS: Animal[] = ["bunny", "bear", "cat", "chick"];
export const isAnimal = (x: unknown): x is Animal => ANIMALS.includes(x as Animal);

export const NICKNAME_MAX = 16;
export type NicknameProblem = "length" | "letters" | "contact" | "other";

/** What one fan sees of another in a list. The nickname is null when the owner of the site hid it. */
export type FanFace = { code: string; nickname: string | null; animal: Animal; shared: boolean };
/** Everything about your own card. */
export type MyFan = {
  fan: (FanFace & { nickname: string; hidden: boolean }) | null;
  friends: FanFace[];
  /** Fans who asked you. */
  asks: FanFace[];
  /** Fans you asked. */
  sent: FanFace[];
  blocked: FanFace[];
};
/** What anyone with the link sees. */
export type FanCard = { nickname: string; animal: Animal; follows: string[]; stickers: string[]; relation: "me" | "friends" | "sent" | "asked" | null };

export const FRIEND_ACTIONS = ["add", "remove", "block", "unblock"] as const;
export type FriendAction = (typeof FRIEND_ACTIONS)[number];

export const fanPath = (code: string) => `/fan?id=${code}`;
export const isCode = (x: unknown): x is string => typeof x === "string" && /^[a-z0-9]{12}$/.test(x);
