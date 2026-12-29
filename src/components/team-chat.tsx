"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CHAT, cleanMessage, type Message } from "@/lib/chat-rules";
import { during, patience } from "@/lib/waiting";
import { AnimalFace } from "./art";
import { useAsk } from "./ask-first";
import { useLang, useWords } from "./lang";
import { Button, Icon } from "./ui";

const EVERY = 10_000;

/** One chat for the whole team. It looks for new messages while it is open and in view, and rests otherwise. */
export function TeamChat({ where, headers }: { where: string; headers?: Record<string, string> }) {
  const lang = useLang();
  const t = useWords();
  const list = useRef<HTMLUListElement>(null);
  const [older, setOlder] = useState<Message[]>([]);
  const [recent, setRecent] = useState<Message[]>();
  const [more, setMore] = useState(false);
  const [text, setText] = useState("");
  const [askFirst, question] = useAsk();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  const ask = useCallback(async (query: string, body?: object) => {
    const response = await fetch(`${where}${query}`, { signal: patience(), headers: { ...headers, ...(body && { "Content-Type": "application/json" }) }, ...(body && { method: "POST", body: JSON.stringify(body) }) });
    if (!response.ok) throw new Error(String(response.status));
    return ((await response.json()) as { messages: Message[] }).messages;
  }, [where, headers]);

  useEffect(() => {
    let live = true;
    let first = true;
    const look = async () => {
      if (document.hidden) return;
      try {
        const found = await (first ? during(ask("")) : ask(""));
        if (!live) return;
        if (first) setMore(found.length === CHAT.page);
        first = false;
        // Messages that no longer fit in the newest ones move up, so none go missing.
        setRecent((before) => {
          const start = found[0]?.id ?? Infinity;
          const pushed = found.length === CHAT.page ? (before ?? []).filter((m) => m.id < start) : [];
          if (pushed.length) setOlder((all) => [...all.filter((m) => m.id < pushed[0].id), ...pushed]);
          return found;
        });
        setProblem("");
      } catch { if (live && first) setProblem(t.didNotWork); }
    };
    look();
    const timer = setInterval(look, EVERY);
    document.addEventListener("visibilitychange", look);
    return () => { live = false; clearInterval(timer); document.removeEventListener("visibilitychange", look); };
  }, [ask, t]);

  // New messages scroll into view only for someone who is already reading the end.
  const newest = recent?.at(-1)?.id;
  const atEnd = useRef(true);
  useEffect(() => { if (list.current && atEnd.current) list.current.scrollTop = list.current.scrollHeight; }, [newest]);

  async function run(work: () => Promise<void>) {
    setBusy(true);
    setProblem("");
    try { await work(); } catch (error) { setProblem(error instanceof Error && error.message === "429" ? t.chatWait : t.didNotWork); }
    setBusy(false);
  }
  function send(e: React.FormEvent) {
    e.preventDefault();
    const words = cleanMessage(text);
    if (!words) { if (text.trim()) setProblem(t.chatLong); return; }
    atEnd.current = true;
    run(async () => { setRecent(await ask("", { text: words })); setText(""); });
  }
  const remove = (id: number) => run(async () => { setRecent(await ask("", { remove: id })); setOlder((all) => all.filter((m) => m.id !== id)); });

  const all = [...older, ...(recent ?? [])];
  const canRemoveAll = Boolean(headers); // Only the owner sends a key, and the server checks it.
  const time = new Intl.DateTimeFormat(lang, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  return (
    <div className="chat">
      <p>{t.chatIntro}</p>
      <ul ref={list} className="chat-list" tabIndex={0} aria-label={t.chatTitle} onScroll={(e) => { const x = e.currentTarget; atEnd.current = x.scrollHeight - x.scrollTop - x.clientHeight < 60; }}>
        {more && all.length > 0 && <li className="chat-more"><Button look="quiet" className="edit-add" disabled={busy} onClick={() => run(async () => { const found = await ask(`?before=${all[0].id}`); setOlder((x) => [...found, ...x]); setMore(found.length === CHAT.page); })}>{t.chatOlder}</Button></li>}
        {recent?.length === 0 && older.length === 0 && <li className="chat-more muted">{t.chatEmpty}</li>}
        {all.map((m) => {
          const role = m.role === "owner" ? t.chatOwner : t.roles[m.role][0];
          return (
            <li key={m.id} className={m.mine ? "chat-message is-mine" : "chat-message"}>
              <span className="chat-face">{m.animal ? <AnimalFace animal={m.animal} size={36} /> : <Icon name={m.role === "owner" ? "crown" : "person"} size={24} />}</span>
              <div className="chat-words">
                <p className="chat-who"><b>{m.mine ? t.chatYou : m.name ?? role}</b>{!m.mine && m.name && <span>{role}</span>}<time dateTime={new Date(m.sentAt * 1000).toISOString()}>{time.format(m.sentAt * 1000)}</time>{(m.mine || canRemoveAll) && <button type="button" className="chat-remove" disabled={busy} aria-label={t.chatDelete} onClick={() => askFirst({ title: t.chatDeleteSure, text: t.chatDeleteText, yes: t.chatDelete, go: () => remove(m.id) })}><Icon name="close" size={16} /></button>}</p>
                <p className="chat-text">{m.text}</p>
              </div>
            </li>
          );
        })}
      </ul>
      <form className="chat-form" onSubmit={send}>
        <textarea aria-label={t.chatWrite} placeholder={t.chatWrite} rows={1} maxLength={CHAT.most} value={text} onChange={(e) => { setText(e.target.value); setProblem(""); }} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && matchMedia("(pointer: fine)").matches) send(e); }} />
        <Button type="submit" look="pink" disabled={busy || !text.trim()}>{t.chatSend}</Button>
      </form>
      <p role="alert" className="account-problem">{problem}</p>
      {question}
    </div>
  );
}
