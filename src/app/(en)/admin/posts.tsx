"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui";
import { convertPubmat } from "@/lib/convert-photo";
import { groups } from "@/lib/data";
import { nextBirthdays } from "@/lib/dates";
import { greetingAt } from "@/lib/greeting-time";
import { CAPTION_MAX, fitsInstagram, PLACES, planProblem, stopped, waits, type Place, type Post } from "@/lib/post-rules";
import { during } from "@/lib/waiting";
import { askAdmin, PROBLEM } from "./ask";

type Data = { posts: Post[] };
type Picked = { picture: Blob; width: number; height: number; url: string };
const RUNS = "https://github.com/fortifiedcalcium/chouchou/actions/workflows/posts.yml";
const EMPTY = { caption: "", facebook: true, instagram: true, soon: true, at: "" };
const message = (error: unknown) => (error instanceof Error ? error.message : PROBLEM);
/** The day and the time each stay on one line. */
const when = (seconds: number) => {
  const d = new Date(seconds * 1000), whole = (words: string) => words.replace(/\s/g, "\u00a0");
  return `${whole(d.toLocaleDateString("en", { weekday: "short", month: "short", day: "numeric" }))}, ${whole(d.toLocaleTimeString("en", { hour: "numeric", minute: "2-digit" }))}`;
};
const seconds = () => Math.floor(Date.now() / 1000);
/** Now, in the way a date field writes it, on this device's own clock. */
const fieldNow = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16); };

function Picture({ adminKey, id }: { adminKey: string; id: string }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    let live = true, made = "";
    fetch(`/api/admin/posts/picture?id=${id}`, { headers: { "x-admin-key": adminKey } }).then((r) => (r.ok ? r.blob() : null)).then((b) => { if (b && live) setUrl(made = URL.createObjectURL(b)); }, () => {});
    return () => { live = false; URL.revokeObjectURL(made); };
  }, [adminKey, id]);
  return <div className="post-picture">{url && <img src={url} alt="" />}</div>;
}

/** Plans pubmats for Facebook and Instagram. GitHub posts them when it is time (ad/post-pubmats.mjs). */
export function Posts({ adminKey }: { adminKey: string }) {
  const [posts, setPosts] = useState<Post[]>();
  const [view, setView] = useState<"wait" | "up">("wait");
  const [plan, setPlan] = useState(EMPTY);
  const [picked, setPicked] = useState<Picked>();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [note, setNote] = useState("");
  const [sure, setSure] = useState("");
  const shownUrl = useRef("");

  useEffect(() => {
    during(askAdmin<Data>(adminKey, "posts")).then((d) => setPosts(d.posts), (e) => setProblem(message(e)));
    return () => URL.revokeObjectURL(shownUrl.current);
  }, [adminKey]);

  function show(next?: Omit<Picked, "url">) {
    URL.revokeObjectURL(shownUrl.current);
    shownUrl.current = next ? URL.createObjectURL(next.picture) : "";
    setPicked(next && { ...next, url: shownUrl.current });
  }
  async function work(job: () => Promise<void>) {
    setBusy(true); setProblem(""); setNote("");
    try { await during(job()); } catch (e) { setProblem(message(e)); }
    setBusy(false);
  }
  const choose = (file?: File) => file && work(async () => show(await convertPubmat(file)));
  const change = (id: string, what: "again" | "remove") => work(async () => { setPosts((await askAdmin<Data>(adminKey, "posts", { id, do: what })).posts); setSure(""); });

  function send(e: React.FormEvent) {
    e.preventDefault();
    const dueAt = plan.soon ? seconds() : plan.at ? Math.floor(new Date(plan.at).getTime() / 1000) : NaN;
    const wrong = !picked ? "Please choose a picture." : planProblem({ ...plan, dueAt }, seconds())
      ?? (plan.instagram && !fitsInstagram(picked.width, picked.height) ? "Instagram does not take this shape. Use a picture between 4:5 (tall) and 1.91:1 (wide), or post it on Facebook only." : null);
    if (wrong) { setNote(""); setProblem(wrong); return; }
    work(async () => {
      const form = new FormData();
      form.set("picture", picked!.picture, "picture.webp");
      form.set("caption", plan.caption);
      for (const place of Object.keys(PLACES) as Place[]) if (plan[place]) form.set(place, "yes");
      if (!plan.soon) form.set("dueAt", String(dueAt));
      const response = await fetch("/api/admin/posts", { method: "POST", headers: { "x-admin-key": adminKey }, body: form });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error ?? PROBLEM);
      setPosts(data.posts); setPlan(EMPTY); show(); setView("wait");
      setNote(plan.soon ? "Saved. It goes out by itself, often only after a few hours." : `Saved for ${when(dueAt)}.`);
    });
  }

  if (!posts) return <p role="alert" className="is-problem">{problem}</p>;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const birthdays = nextBirthdays(groups.flatMap((group) => group.members.map((member) => ({ group, member }))), today);
  const greetsAt = (d: Date) => new Date(greetingAt(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString().slice(0, 10)));
  const sameDay = plan.soon || !plan.at ? [] : birthdays.filter((b) => greetsAt(b.date).toDateString() === new Date(plan.at).toDateString());
  const shown = posts.filter((p) => waits(p) === (view === "wait"));
  return (
    <>
      <p className="admin-intro">Plan your pubmats for Facebook and Instagram, and they go out by themselves. Only post pictures you may use.</p>
      <form className="card-form apply-form post-form" onSubmit={send} onChange={() => { if (problem) setProblem(""); if (note) setNote(""); }}>
        {picked && <img className="team-photo" src={picked.url} alt="Your pubmat" />}
        <label className={`btn btn-surface${busy ? " is-off" : ""}`}>
          {picked ? "Choose another picture" : "Choose a picture"}
          <input type="file" accept="image/*" className="vh" disabled={busy} onChange={(e) => { choose(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
        <label htmlFor="post-caption">Caption</label>
        <textarea id="post-caption" rows={6} maxLength={CAPTION_MAX} aria-describedby="post-count" value={plan.caption} onChange={(e) => setPlan({ ...plan, caption: e.target.value })} />
        <p id="post-count" className="muted">{plan.caption.length} / {CAPTION_MAX}</p>
        <fieldset className="apply-wide">
          <legend>Where</legend>
          {(Object.keys(PLACES) as Place[]).map((p) => <label key={p} className="animal-pick"><input type="checkbox" checked={plan[p]} onChange={() => setPlan({ ...plan, [p]: !plan[p] })} />{PLACES[p]}</label>)}
        </fieldset>
        <fieldset className="apply-wide">
          <legend>When</legend>
          <label className="animal-pick"><input type="radio" name="when" checked={plan.soon} onChange={() => setPlan({ ...plan, soon: true })} />Soon</label>
          <label className="animal-pick"><input type="radio" name="when" checked={!plan.soon} onChange={() => setPlan({ ...plan, soon: false })} />On a date</label>
        </fieldset>
        {!plan.soon && <><label htmlFor="post-at">Date and time</label><input id="post-at" type="datetime-local" min={fieldNow()} value={plan.at} onChange={(e) => setPlan({ ...plan, at: e.target.value })} /></>}
        {sameDay.length > 0 && <p>A birthday post for {sameDay.map((b) => b.member.name).join(" and ")} also goes out that day, at {greetsAt(sameDay[0].date).toLocaleTimeString("en", { hour: "numeric", minute: "2-digit" })}.</p>}
        <p className="muted">{plan.soon ? "It goes out by itself, often only after a few hours." : "This is the time on your device. A post can go out a few hours later than planned."}</p>
        <p role="alert" className="account-problem">{problem}</p>
        <p role="status">{note}</p>
        <Button type="submit" look="pink" disabled={busy}>{plan.soon ? "Post it" : "Plan it"}</Button>
      </form>

      <div role="group" aria-label="Which posts" className="view-switch admin-tabs">
        {(["wait", "up"] as const).map((v) => <button key={v} type="button" aria-pressed={view === v} onClick={() => { setView(v); setSure(""); }}>{v === "wait" ? "Waiting" : "Posted"} ({posts.filter((p) => waits(p) === (v === "wait")).length})</button>)}
      </div>
      <ul className="applicants">
        {shown.map((p) => (
          <li key={p.id} className="admin-group post-row">
            <Picture adminKey={adminKey} id={p.id} />
            <div>
              <h2>{when(p.due_at)}</h2>
              <p className="muted">{(Object.keys(PLACES) as Place[]).filter((k) => p[k] !== "off").map((k) => `${PLACES[k]}${waits(p) && p[k] === "up" ? " (posted)" : ""}`).join(" and ")}</p>
              <p className="apply-text post-caption">{p.caption}</p>
              {waits(p) && p.problem && <p className="is-problem">{stopped(p) ? "It did not work after three tries." : "It did not work yet. It tries again by itself."} {p.problem}</p>}
              {waits(p) && !p.problem && p.due_at < seconds() - 7200 && <p className="is-problem">This should have gone out by now. <a href={RUNS} target="_blank" rel="noreferrer">See what happened on GitHub</a></p>}
              <div className="fan-actions">
                {stopped(p) && sure !== p.id && <Button look="pink" disabled={busy} onClick={() => change(p.id, "again")}>Try again</Button>}
                {sure === p.id
                  ? <><Button look="pink" disabled={busy} onClick={() => change(p.id, "remove")}>{view === "wait" ? "Yes, cancel it" : "Yes, remove it"}</Button><Button look="quiet" disabled={busy} onClick={() => setSure("")}>Keep it</Button></>
                  : <Button look="quiet" disabled={busy} onClick={() => setSure(p.id)}>{view === "wait" ? "Cancel this post" : "Remove from this list"}</Button>}
              </div>
              {sure === p.id && view === "up" && <p className="muted">It stays on Facebook and Instagram.</p>}
            </div>
          </li>
        ))}
      </ul>
      {shown.length === 0 && <p className="admin-intro">{view === "wait" ? "Nothing is waiting." : "Nothing here yet."}</p>}

      <section className="admin-group post-birthdays">
        <h2>Next birthday posts</h2>
        <p className="muted">These are made and posted by themselves in the morning, so you do not need to plan them.</p>
        <ul>{birthdays.slice(0, 5).map(({ group, member, date }) => <li key={`${group.slug}/${member.slug}`}><b>{member.name}</b> <span className="muted">{group.name}</span><span>{date.toLocaleDateString("en", { month: "short", day: "numeric" })}</span></li>)}</ul>
      </section>
    </>
  );
}
