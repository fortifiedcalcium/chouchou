import type { Badge } from "./milestone-rules";
import type { Animal, Wears } from "@/components/art";
import { isItem } from "./saved-rules";

// Shared by the browser and the server.
export const ANIMALS: Animal[] = ["bunny", "bear", "cat", "chick"];
export const isAnimal = (x: unknown): x is Animal => ANIMALS.includes(x as Animal);

// How a fan dresses up their profile. Lists only: many fans may be young, so nothing here is free text.
export const COLORS = ["pink", "blue", "yellow", "mint", "purple", "orange"] as const;
export const WEARS: Wears[] = ["none", "bow", "flower", "crown", "glasses", "headphones"];
export const SAYINGS = ["none", "cheer", "music", "dance", "collect", "fresh", "live", "one", "all"] as const;
export type FanStyle = { color: (typeof COLORS)[number]; wears: Wears; says: (typeof SAYINGS)[number]; /** One member, as "izna/mai". */ favorite: string | null };
export const PLAIN: FanStyle = { color: "pink", wears: "none", says: "none", favorite: null };
export type Face = { animal: Animal } & Pick<FanStyle, "color" | "wears">;

/** Returns a checked style, or null if anything in it is not on the lists. */
export function cleanStyle(x: unknown): FanStyle | null {
  const o = (typeof x === "object" && x !== null ? x : {}) as Record<string, unknown>;
  const color = COLORS.find((c) => c === o.color);
  const wears = WEARS.find((w) => w === o.wears);
  const says = SAYINGS.find((s) => s === o.says);
  if (!color || !wears || !says || !(o.favorite === null || isItem("stickers", o.favorite))) return null;
  return { color, wears, says, favorite: o.favorite };
}

export const NICKNAME_MAX = 16;
export type NicknameProblem = "length" | "letters" | "contact" | "other";

/** What one fan sees of another in a list. The nickname is null when the owner of the site hid it. */
export type FanFace = Face & { code: string; nickname: string | null; shared: boolean };
/** Everything about your own card. */
export type MyFan = {
  fan: (FanFace & FanStyle & { nickname: string; hidden: boolean }) | null;
  friends: FanFace[];
  /** Fans who asked you. */
  asks: FanFace[];
  /** Fans you asked. */
  sent: FanFace[];
  blocked: FanFace[];
};
/** What anyone with the link sees. */
export type FanCard = FanStyle & { nickname: string; animal: Animal; /** Of a contributor. */ badge: Badge | null; follows: string[]; stickers: string[]; relation: "me" | "friends" | "sent" | "asked" | null };

export const FRIEND_ACTIONS = ["add", "remove", "block", "unblock"] as const;
export type FriendAction = (typeof FRIEND_ACTIONS)[number];

export const fanPath = (code: string) => `/fan?id=${code}`;
export const isCode = (x: unknown): x is string => typeof x === "string" && /^[a-z0-9]{12}$/.test(x);
