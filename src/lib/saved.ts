import { useSyncExternalStore } from "react";

// Follows, stickers, the vote and reminders live in this browser until login exists (step 5 in CLAUDE.md).

export type Saved = { follows: string[]; stickers: string[]; reminders: string[]; vote: string | null };
type ListName = "follows" | "stickers" | "reminders";

const KEY = "chouchou";
const EMPTY: Saved = { follows: [], stickers: [], reminders: [], vote: null };

let current: Saved | null = null;
const listeners = new Set<() => void>();

const strings = (x: unknown) => (Array.isArray(x) ? x.filter((v): v is string => typeof v === "string") : []);

function parse(text: string | null): Saved {
  try {
    const x = JSON.parse(text ?? "{}") ?? {};
    return { follows: strings(x.follows), stickers: strings(x.stickers), reminders: strings(x.reminders), vote: typeof x.vote === "string" ? x.vote : null };
  } catch {
    return EMPTY;
  }
}

function read(): Saved {
  if (!current) {
    try {
      current = parse(localStorage.getItem(KEY));
    } catch {
      current = EMPTY; // Storage is blocked. Choices then last until the tab closes.
    }
  }
  return current;
}

function write(next: Saved) {
  current = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((l) => l());
}

function onStorage(e: StorageEvent) {
  if (e.key !== KEY && e.key !== null) return;
  current = parse(e.newValue);
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

export const useSaved = () => useSyncExternalStore(subscribe, read, () => EMPTY);

export function toggle(list: ListName, id: string) {
  const saved = read();
  const has = saved[list].includes(id);
  write({ ...saved, [list]: has ? saved[list].filter((x) => x !== id) : [...saved[list], id] });
}

export const setVote = (vote: string | null) => write({ ...read(), vote });
