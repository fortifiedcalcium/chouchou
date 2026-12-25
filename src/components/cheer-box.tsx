"use client";

import { useEffect, useState } from "react";
import { cheersFor, isBirthdaySomewhere, type Cheer, type Cheers } from "@/lib/cheer-rules";
import type { Member } from "@/lib/data";
import { isAnimal } from "@/lib/fan-rules";
import { celebrate, feel } from "@/lib/feel";
import { useAccount } from "@/lib/saved";
import { during, patience } from "@/lib/waiting";
import { useToday } from "@/lib/use-today";
import { AnimalFace } from "./art";
import { useWords } from "./lang";
import { ButtonLink, Icon, Star, type IconName } from "./ui";

const icons: Record<Cheer, IconName | "star"> = { birthday: "birthdays", wish: "balloon", shine: "star", love: "poll", proud: "crown", music: "music", smile: "sun", rest: "moon" };

/** Ready-made cheers for one member, with totals. Nobody can write their own words. */
export function CheerBox({ id, name, born }: { id: string; name: string; born: Member["born"] }) {
  const t = useWords();
  const { me } = useAccount();
  const today = useToday();
  const [cheers, setCheers] = useState<Cheers>();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<"sent" | "sign-in" | "failed">();

  useEffect(() => {
    let live = true;
    fetch(`/api/cheers?member=${encodeURIComponent(id)}`).then((r) => (r.ok ? r.json() : Promise.reject())).then((c) => live && setCheers(c), () => live && setNote("failed"));
    return () => { live = false; };
  }, [id]);

  async function send(cheer: Cheer, button: Element) {
    if (!me?.user) return setNote("sign-in");
    const off = cheers?.mine === cheer;
    if (off) feel("sad");
    else celebrate(button);
    setBusy(true);
    try {
      const response = await during(fetch("/api/cheers", { method: "POST", signal: patience(), headers: { "Content-Type": "application/json" }, body: JSON.stringify({ member: id, cheer: off ? null : cheer }) }));
      if (!response.ok) throw new Error(String(response.status));
      setCheers(await response.json());
      setNote(off ? undefined : "sent");
    } catch {
      setNote("failed");
    }
    setBusy(false);
  }

  // `today` is null while the page is pre-built. The birthday cheers wait for the visitor's clock.
  const now = today ? Date.now() : 0;
  const birthday = today !== null && isBirthdaySomewhere(born, now);
  const total = Object.values(cheers?.totals ?? {}).reduce((sum, n) => sum + n, 0);

  return (
    <section className="cheer-box">
      <div className="cheer-head">
        <h2 className="subtitle">{t.cheerFor(name)}</h2>
        <p className="muted">{cheers ? t.cheerCount(total) : note === "failed" ? "\u00a0" : t.loading}</p>
      </div>
      <p>{birthday ? t.cheerDay : t.cheerOnce}</p>
      <ul className="cheer-list">
        {(today ? cheersFor(born, now) : cheersFor({ year: 0, month: 0, day: 0 }, 0)).map((c) => {
          const on = cheers?.mine === c;
          const icon = icons[c];
          return (
            <li key={c}>
              <button type="button" className="cheer" aria-pressed={on} disabled={busy || !me} onClick={(e) => send(c, e.currentTarget)}>
                {icon === "star" ? <Star on={on} size={26} /> : <Icon name={icon} size={26} stroke={2.4} />}
                <span>{t.cheers[c]}</span>
                <b>{cheers?.totals[c] ?? 0}</b>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="cheer-end">
        <div role="status">
          {note === "sent" && t.cheerSent}
          {note === "failed" && t.didNotWork}
          {note === "sign-in" && <span className="cheer-sign-in">{t.signInToCheer}{me?.login && <ButtonLink look="pink" href="/account">{t.signIn}</ButtonLink>}</span>}
        </div>
        {!!cheers?.animals.length && (
          <div role="img" aria-label={t.latestFans} className="cheer-crowd lively">{cheers.animals.filter(isAnimal).map((a, i) => <AnimalFace key={i} animal={a} size={34} feeling={cheers.mine ? "happy" : undefined} />)}</div>
        )}
      </div>
    </section>
  );
}
