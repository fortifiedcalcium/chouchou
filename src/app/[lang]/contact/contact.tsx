"use client";

import { useEffect, useState } from "react";
import { Link, useWords } from "@/components/lang";
import { Mascot } from "@/components/mascot";
import { Button } from "@/components/ui";
import { cleanMessage, MESSAGE, TOPICS, type Message } from "@/lib/contact-rules";
import { isCode } from "@/lib/fan-rules";
import { during, patience } from "@/lib/waiting";

/** Anyone can write to the owner, with or without an account. The site keeps the message and shows it on /admin. */
export function Contact() {
  const t = useWords();
  const [m, setM] = useState<Message>({ kind: "photo", card: "", text: "", email: "" });
  const [website, setWebsite] = useState(""); // Hidden from people. Programs that fill in every box give themselves away.
  const [state, setState] = useState<"writing" | "sending" | "sent">("writing");
  const [problem, setProblem] = useState("");

  // A fan card leads here with its code.
  useEffect(() => {
    const card = new URLSearchParams(window.location.search).get("fan");
    if (isCode(card)) setM((old) => ({ ...old, kind: "fan", card }));
  }, []);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const ready = cleanMessage(m);
    if (!ready || "problem" in ready) return setProblem(t.contactNeed[ready?.problem ?? "text"]);
    setState("sending");
    setProblem("");
    try {
      const response = await during(fetch("/api/contact", { method: "POST", signal: patience(), headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...ready, website }) }));
      if (!response.ok) throw new Error(String(response.status));
      setState("sent");
      window.scrollTo(0, 0);
    } catch (error) {
      setProblem(error instanceof Error && error.message === "429" ? t.contactFull : t.didNotWork);
      setState("writing");
    }
  }

  if (state === "sent") {
    return (
      <div className="account" role="status">
        <Mascot size={150} />
        <h1 className="title">{t.contactSent}</h1>
        <p>{m.email.trim() ? t.contactAnswer(m.email.trim()) : t.contactThanks}</p>
      </div>
    );
  }
  return (
    <div className="account">
      <h1 className="title">{t.contact}</h1>
      <p>{t.contactWhy}</p>
      <form className="card-form apply-form" noValidate onSubmit={send} onChange={() => problem && setProblem("")}>
        <fieldset className="apply-wide">
          <legend>{t.sendAbout}</legend>
          {TOPICS.map((kind) => (
            <label key={kind} className="animal-pick"><input type="radio" name="kind" value={kind} checked={m.kind === kind} onChange={() => setM({ ...m, kind })} />{t.topics[kind]}</label>
          ))}
        </fieldset>
        {m.kind === "photo" && <p>{t.contactPhoto}</p>}
        {m.kind === "fan" && m.card && <p>{t.contactCard}</p>}
        <label htmlFor="message">{t.chatWrite}</label>
        <textarea id="message" required rows={6} maxLength={MESSAGE.max} aria-describedby="message-hint" value={m.text} onChange={(e) => setM({ ...m, text: e.target.value })} />
        <p id="message-hint" className="muted">{t.contactHint}</p>
        <label htmlFor="email">{t.contactEmail}</label>
        <input id="email" type="email" autoComplete="email" maxLength={254} value={m.email} onChange={(e) => setM({ ...m, email: e.target.value })} />
        <div hidden><input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={website} onChange={(e) => setWebsite(e.target.value)} /></div>
        <p className="muted">{t.contactReads}<br /><Link href="/privacy">{t.howWeHandle}</Link></p>
        <p role="alert" className="account-problem">{problem}</p>
        <div className="row"><Button type="submit" look="pink" disabled={state === "sending"}>{t.sendIt}</Button></div>
      </form>
    </div>
  );
}
