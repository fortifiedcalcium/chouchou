import { useSyncExternalStore } from "react";

// Remembers that this browser once opened /admin with the right key, only to show a button in the menu.
// It gives no access: /admin still asks for the key, and the key itself is never saved.
const KEY = "chouchou-owner";
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
const read = () => { try { return localStorage.getItem(KEY) === "yes"; } catch { return false; } };

export const useOwner = () => useSyncExternalStore(subscribe, read, () => false);
export function rememberOwner() {
  try { localStorage.setItem(KEY, "yes"); } catch {}
  listeners.forEach((l) => l());
}
