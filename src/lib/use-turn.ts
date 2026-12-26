import { useSyncExternalStore } from "react";
import { turnAt } from "./week";

const never = () => () => {};

/** Null while the page is pre-built, because the build week may not be this week. */
export const useTurn = (groupCount: number) => useSyncExternalStore<number | null>(never, () => turnAt(Date.now(), groupCount), () => null);
