"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui";
import type { SentMessage } from "@/lib/contact-rules";
import { fanPath } from "@/lib/fan-rules";
import { en as t } from "@/lib/i18n/words/en";
import { during } from "@/lib/waiting";
import { askAdmin, PROBLEM } from "./ask";

type Data = { messages: SentMessage[] };
const VIEWS = [["New", false], ["Done", true]] as const;
const day = (seconds: number) => new Date(seconds * 1000).toLocaleDateString("en", { dateStyle: "medium" });

/** Gmail with the address filled in. A mailto link does nothing on a computer without an email app. */
const answerTo = (email: string) => `https://mail.google.com/mail/?${new URLSearchParams({ view: "cm", fs: "1", to: email, su: "Your message to Chouchou" })}`;

/** What people wrote on the Contact page, newest first. */
export function Messages({ adminKey, onWaiting }: { adminKey: string; /** Hears how many are not done yet. */ onWaiting: (count: number) => void }) {
  const [messages, setMessages] = useState<SentMessage[]>();
  const [done, setDone] = useState(false);
  const [asking, setAsking] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  useEffect(() => {
    during(askAdmin<Data>(adminKey, "messages")).then((d) => setMessages(d.messages), () => setProblem(PROBLEM));
  }, [adminKey]);

  async function change(body: { id: string; done: boolean } | { id: string; remove: true }) {
    setBusy(true);
    setProblem("");
    try {
      setMessages((await during(askAdmin<Data>(adminKey, "messages", body))).messages);
      setAsking(undefined);
    } catch {
      setProblem(PROBLEM);
    }
    setBusy(false);
  }

  useEffect(() => { if (messages) onWaiting(messages.filter((m) => !m.done).length); }, [messages, onWaiting]);

  const shown = messages?.filter((m) => m.done === done);
  return (
    <>
      <p className="admin-intro">What people wrote on the Contact page, newest first. Only you see this. Answer opens Gmail in a new tab, with the address filled in. Delete a message when you no longer need it, and always when someone asks you to.</p>
      <p role="alert" className="is-problem">{problem}</p>
      <div role="group" aria-label="Which messages" className="view-switch admin-tabs">
        {VIEWS.map(([label, on]) => <button key={label} type="button" aria-pressed={done === on} onClick={() => setDone(on)}>{label} ({messages?.filter((m) => m.done === on).length ?? 0})</button>)}
      </div>
      {shown?.length === 0 && <p className="admin-intro">None here.</p>}
      <ul className="applicants">
        {shown?.map((m) => (
          <li key={m.id} className="admin-group">
            <h2>{t.topics[m.kind]}</h2>
            <p className="muted">{day(m.sentAt)}{m.email ? ` · ${m.email}` : " · Left no email address"}</p>
            {m.card && <p>{m.nickname ? <>Fan card: <a href={fanPath(m.card)}>{m.nickname}</a>. You can hide the nickname under Fan names.</> : "That fan card has a new code now, or is gone."}</p>}
            <p className="apply-text">{m.text}</p>
            <div className="fan-actions">
              {m.email && <a className="btn btn-pink" target="_blank" rel="noreferrer" href={answerTo(m.email)}>Answer<span className="vh"> {m.email}</span></a>}
              <Button look="quiet" disabled={busy} onClick={() => change({ id: m.id, done: !m.done })}>{m.done ? "Back to New" : "Done"}</Button>
              {asking === m.id
                ? <><Button look="quiet" disabled={busy} onClick={() => change({ id: m.id, remove: true })}>Yes, delete it</Button><Button look="quiet" disabled={busy} onClick={() => setAsking(undefined)}>Keep it</Button></>
                : <Button look="quiet" disabled={busy} onClick={() => setAsking(m.id)}>Delete</Button>}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
