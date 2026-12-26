// Planned posts for Facebook and Instagram, shared by the admin page and the server.
export type PlaceState = "off" | "wait" | "up";
export type Post = { id: string; caption: string; facebook: PlaceState; instagram: PlaceState; due_at: number; problem: string; tries: number };
export type Plan = { caption: string; facebook: boolean; instagram: boolean; dueAt: number };

export const PLACES = { facebook: "Facebook", instagram: "Instagram" } as const;
export type Place = keyof typeof PLACES;
/** Instagram takes 2200 letters and 30 hashtags. */
export const CAPTION_MAX = 2200;
export const TAGS_MAX = 30;
export const POST_BYTES = 3_000_000;
/** The longest side of a stored pubmat. At 4:5 it is then 1440 wide, the most Instagram shows. */
export const POST_SIZE = 1800;
export const MAX_WAITING = 50;
export const MAX_TRIES = 3;
const YEAR = 366 * 86_400;

const isId = (id: unknown): id is string => typeof id === "string" && /^[0-9a-f-]{36}$/.test(id);
export { isId as isPostId };
export const postKey = (id: string) => `posts/${id}.webp`;
export const waits = (p: Post) => p.facebook === "wait" || p.instagram === "wait";
export const stopped = (p: Post) => waits(p) && p.tries >= MAX_TRIES;

/** Instagram refuses pictures taller than 4:5 or wider than 1.91:1. A little room is for rounding. */
export const fitsInstagram = (width: number, height: number) => width / height >= 0.795 && width / height <= 1.915;

/** What is wrong with a plan, in words for the owner, or null. Times are in seconds. */
export function planProblem({ caption, facebook, instagram, dueAt }: Plan, now: number): string | null {
  if (!facebook && !instagram) return "Please choose Facebook, Instagram or both.";
  if (!caption.trim()) return "Please write a caption.";
  if (caption.length > CAPTION_MAX) return `Please make the caption shorter: ${CAPTION_MAX} letters at most.`;
  if (instagram && (caption.match(/#[\p{L}\p{N}_]+/gu)?.length ?? 0) > TAGS_MAX) return `Instagram takes ${TAGS_MAX} hashtags at most.`;
  if (!Number.isInteger(dueAt)) return "Please pick a date and time.";
  if (dueAt < now - 600) return "That time has passed. Please pick a later one.";
  if (dueAt > now + YEAR) return "Please pick a date within a year.";
  return null;
}
