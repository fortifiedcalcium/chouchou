import { useSyncExternalStore } from "react";

// Next.js gets the pages behind visible links ahead of time, so they open at once. On a slow connection those took
// the place of the photos. So it waits until this page is complete, and does not do it for people who save data.
let ready = false;
let waiting = false;
const told = new Set<() => void>();

function start() {
  if (waiting) return;
  waiting = true;
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } };
  if (connection?.saveData || connection?.effectiveType?.includes("2g")) return;
  const go = () => setTimeout(() => { ready = true; told.forEach((tell) => tell()); }, 1000);
  if (document.readyState === "complete") go();
  else addEventListener("load", go, { once: true });
}

const listen = (tell: () => void) => {
  told.add(tell);
  start();
  return () => { told.delete(tell); };
};

/** Whether links may get their pages ahead of time. */
export const usePagesAhead = () => useSyncExternalStore(listen, () => ready, () => false);
