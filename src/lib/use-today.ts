import { useSyncExternalStore } from "react";

const never = () => () => {};
const midnight = () => new Date().setHours(0, 0, 0, 0);

/** Today at midnight on the visitor's clock. Null while the page is pre-built, because the build day is not today. */
export function useToday(): Date | null {
  const time = useSyncExternalStore<number | null>(never, midnight, () => null);
  return time === null ? null : new Date(time);
}
