import { useEffect, useRef, useSyncExternalStore } from "react";

// Everything on the page that is waiting for data. components/loading.tsx turns this into the pop-up.
// A wait ends when its work ends or its part of the page goes away, so the pop-up can never stay behind.

export type Wait = { failed?: boolean; retry?: () => void };

const NONE: Wait[] = [];
let waits = NONE;
const listeners = new Set<() => void>();
const set = (next: Wait[]) => { waits = next; listeners.forEach((l) => l()); };
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };

function start(wait: Wait) {
  set([...waits, wait]);
  return () => set(waits.filter((w) => w !== wait));
}

export const useWaits = () => useSyncExternalStore(subscribe, () => waits, () => NONE);
/** Puts away what is showing now. The work itself goes on. */
export const dismiss = () => set(NONE);

/** Shows the pop-up while a button's work runs. The button reports its own problems. */
export async function during<T>(work: Promise<T>): Promise<T> {
  const stop = start({});
  try {
    return await work;
  } finally {
    stop();
  }
}

/** For data a page cannot do without. `retry` runs when someone presses Try again. */
export function useWait(state: "loading" | "failed" | "done", retry?: () => void) {
  const latest = useRef(retry);
  useEffect(() => { latest.current = retry; });
  useEffect(() => {
    if (state !== "done") return start({ failed: state === "failed", retry: () => latest.current?.() });
  }, [state]);
}

/** Long enough for a slow phone. After this a load counts as failed. */
export const patience = () => AbortSignal.timeout(20_000);
