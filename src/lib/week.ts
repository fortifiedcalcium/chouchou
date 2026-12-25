import { useSyncExternalStore } from "react";

// Groups take turns in the order of data.ts, a week each, from Monday to Sunday.
// The week changes at midnight UTC, so everyone in the world sees the same group.
const FIRST_MONDAY = Date.UTC(2026, 11, 21);
const FIRST_GROUP = 1; // IZNA had the first turn.
const WEEK = 7 * 86_400_000;

/** Whose turn it is, as a place in the list of groups. */
export function turnAt(time: number, groupCount: number) {
  const weeks = Math.floor((time - FIRST_MONDAY) / WEEK) + FIRST_GROUP;
  return ((weeks % groupCount) + groupCount) % groupCount;
}

const never = () => () => {};

/** Null while the page is pre-built, because the build week is not this week. */
export const useTurn = (groupCount: number) => useSyncExternalStore<number | null>(never, () => turnAt(Date.now(), groupCount), () => null);
