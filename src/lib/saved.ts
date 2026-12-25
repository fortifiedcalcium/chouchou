import { useSyncExternalStore } from "react";
import { patience, useWait } from "./waiting";
import { cleanSaved, NOTHING, type Change, type ListName, type Me, type Saved } from "./saved-rules";

// Choices show at once from this browser's copy. When someone is signed in, the account in D1 is the
// real one and the copy follows it. When they are not, the copy is all there is.

type State = {
  saved: Saved;
  /** True when `saved` is a copy of an account. */
  fromAccount: boolean;
  /** Null until the server has answered. */
  me: Me | null;
  /** The votes the server last confirmed, so the poll knows when to count again. */
  countedVotes: Saved["votes"];
  /** True when the last choice could not be saved to the account. */
  problem: boolean;
  /** True when the server could not be asked who is signed in. */
  lost: boolean;
};

const KEY = "chouchou";
const START: State = { saved: NOTHING, fromAccount: false, me: null, countedVotes: {}, problem: false, lost: false };

let state: State | null = null;
let ready: Promise<void> | null = null;
let queue: Promise<void> = Promise.resolve();
let waiting = 0;
const listeners = new Set<() => void>();

function stored(text: string | null): Pick<State, "saved" | "fromAccount"> {
  try {
    const x = JSON.parse(text ?? "null");
    return { saved: cleanSaved(x), fromAccount: x?.fromAccount === true };
  } catch {
    return { saved: NOTHING, fromAccount: false };
  }
}

function get(): State {
  if (!state) {
    let text: string | null = null;
    try {
      text = localStorage.getItem(KEY);
    } catch {} // Storage is blocked. Choices then last until the tab closes.
    state = { ...START, ...stored(text) };
  }
  return state;
}

function set(change: Partial<State>) {
  state = { ...get(), ...change };
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...state.saved, fromAccount: state.fromAccount }));
  } catch {}
  listeners.forEach((l) => l());
}

const isEmpty = (s: Saved) => !Object.keys(s.votes).length && !s.follows.length && !s.stickers.length && !s.reminders.length;

async function send(change: Change): Promise<Saved> {
  const response = await fetch("/api/me", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(change) });
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

async function connect() {
  try {
    const response = await fetch("/api/me", { signal: patience() });
    if (!response.ok) throw new Error(String(response.status));
    const me: Me = await response.json();
    if (!me.user || !me.saved) {
      // Signed out, or the session ended: the account's choices should not stay behind in this browser.
      set({ me, lost: false, countedVotes: {}, ...(get().fromAccount ? { saved: NOTHING, fromAccount: false } : {}) });
      return;
    }
    const { saved, fromAccount } = get();
    const real = !fromAccount && !isEmpty(saved) ? await send({ merge: saved }) : me.saved;
    set({ me, lost: false, fromAccount: true, countedVotes: real.votes, ...(waiting ? {} : { saved: real }) });
  } catch {
    set({ lost: true }); // Offline. The copy in this browser still works.
  }
}

function change(next: Saved, message: Change) {
  const { fromAccount } = get();
  set({ saved: next, problem: false });
  if (!fromAccount) return;
  waiting += 1;
  queue = queue.then(async () => {
    await ready;
    try {
      const real = await send(message);
      waiting -= 1;
      set({ countedVotes: real.votes, ...(waiting ? {} : { saved: real }) });
    } catch {
      waiting -= 1;
      set({ problem: true });
      if (!waiting) await connect();
    }
  });
}

function onStorage(e: StorageEvent) {
  if (e.key !== KEY && e.key !== null) return;
  state = { ...get(), ...stored(e.newValue) };
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  ready ??= connect();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

const useStore = () => useSyncExternalStore(subscribe, get, () => START);

export const useSaved = () => useStore().saved;
/** Who is signed in. `me` is null until the server has answered. */
export const useAccount = () => useStore();

/** Shows the pop-up while a page that needs the account waits for it. */
export function useWaitForAccount() {
  const { me, lost } = useStore();
  useWait(me ? "done" : lost ? "failed" : "loading", () => { set({ lost: false }); ready = connect(); });
}

export function toggle(list: ListName, item: string) {
  const { saved } = get();
  const on = !saved[list].includes(item);
  change({ ...saved, [list]: on ? [...saved[list], item] : saved[list].filter((x) => x !== item) }, { list, item, on });
}

export function setVote(group: string, vote: string | null) {
  const { saved } = get();
  const { [group]: _, ...others } = saved.votes;
  change({ ...saved, votes: vote ? { ...others, [group]: vote } : others }, { group, vote });
}

/** Keeps the account button right after changing the fan card or answering a friend request. */
export function setFan(asks: number, face: Me["face"]) {
  const { me } = get();
  if (me) set({ me: { ...me, asks, face } });
}

/** Leaves the page for Google. Throws if that is not possible. */
export async function signIn(comeBackTo: string) {
  const response = await fetch("/api/auth/sign-in/social", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ provider: "google", callbackURL: comeBackTo, errorCallbackURL: comeBackTo }),
  });
  const { url } = response.ok ? await response.json() : {};
  if (!url) throw new Error("Sign-in could not start.");
  window.location.assign(url);
  await new Promise((done) => setTimeout(done, 5000)); // Google takes a moment to open.
}

/** Signs out, or deletes the account, then forgets its choices in this browser. */
export async function leave(how: "sign-out" | "delete") {
  await queue;
  const response =
    how === "delete"
      ? await fetch("/api/me", { method: "DELETE" })
      : await fetch("/api/auth/sign-out", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
  if (!response.ok) throw new Error(String(response.status));
  const { me } = get();
  set({ saved: NOTHING, fromAccount: false, countedVotes: {}, problem: false, me: me && { ...me, user: null, saved: null, asks: 0, face: null } });
}
