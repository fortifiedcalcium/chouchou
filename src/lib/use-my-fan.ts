import { useEffect, useState } from "react";
import type { FanStyle, FriendAction, MyFan, NicknameProblem } from "./fan-rules";
import { setFan, useAccount, useWaitForAccount } from "./saved";
import { during, patience, useWait } from "./waiting";

export class BadNickname extends Error {
  constructor(readonly problem: NicknameProblem) { super(problem); }
}

async function ask(path: string, method: string, body?: object): Promise<MyFan> {
  const response = await fetch(path, { method, signal: patience(), ...(body && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }) });
  const data = await response.json().catch(() => null);
  if (data?.problem) throw new BadNickname(data.problem);
  if (!response.ok) throw new Error(String(response.status));
  setFan(data.asks.length, data.fan && { animal: data.fan.animal, color: data.fan.color, wears: data.fan.wears });
  return data;
}

/** Your card and friends. `mine` is undefined while loading, and null when nobody is signed in. Every change answers with the new state. */
export function useMyFan() {
  const { me } = useAccount();
  const [mine, setMine] = useState<MyFan>();
  const [failed, setFailed] = useState(false);
  const [turn, setTurn] = useState(0);
  const email = me?.user?.email;
  useEffect(() => {
    if (!email) return;
    let live = true;
    ask("/api/fan", "GET").then((m) => live && setMine(m), () => live && setFailed(true));
    return () => { live = false; };
  }, [email, turn]);
  const again = () => { setFailed(false); setTurn((n) => n + 1); };
  useWaitForAccount();
  useWait(!email || mine ? "done" : failed ? "failed" : "loading", again);

  const send = async (path: string, method: string, body?: object) => setMine(await during(ask(path, method, body)));
  return {
    mine: me && !me.user ? null : mine,
    failed,
    again,
    change: (body: ({ nickname: string; animal: string } & FanStyle) | { shared: boolean } | { newCode: true }) => send("/api/fan", "POST", body),
    remove: () => send("/api/fan", "DELETE"),
    friend: (code: string, action: FriendAction) => send(`/api/fan/${code}`, "POST", { action }),
  };
}
