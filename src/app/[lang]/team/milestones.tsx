"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimalFace } from "@/components/art";
import { Link, useLang, useWords } from "@/components/lang";
import { Mascot } from "@/components/mascot";
import { SharePicture } from "@/components/share-picture";
import { SwipeRow } from "@/components/swipe-row";
import { Seal } from "@/components/badge";
import { Button, ButtonLink, Icon, Star } from "@/components/ui";
import type { Adoption } from "@/lib/adopt-rules";
import { listOf } from "@/lib/i18n/lang";
import { groupsIn } from "@/lib/i18n/names";
import { badgeFor, BADGES, MILESTONES, PICTURE, reached, STARS_FOR, starsOf, type Credit, type Milestone } from "@/lib/milestone-rules";
import { useMyFan } from "@/lib/use-my-fan";

const site = () => window.location.origin;

/** What a contributor reached for each group they look after, with pictures to post. */
export function Milestones({ adoptions, credits }: { adoptions: Adoption[]; credits: Credit[] }) {
  const lang = useLang();
  const t = useWords();
  const [chosen, setChosen] = useState<string>();
  const those = (yes: boolean) => groupsIn(lang).filter((g) => adoptions.some((a) => a.group === g.slug && a.yes === yes));
  const [mine, asked] = [those(true), those(false)];
  const group = mine.find((g) => g.slug === chosen) ?? mine[0];
  return (
    <>
      <MyBadge stars={starsOf(credits, mine.map((g) => g.slug))} />
      {mine.length > 1 && (
        <SwipeRow label={t.chooseGroup} className="group-tabs mile-tabs" current={group.slug}>
          {mine.map((g) => <Button key={g.slug} look={g === group ? "pink" : "surface"} aria-current={g === group ? "true" : undefined} onClick={() => setChosen(g.slug)}>{g.name}</Button>)}
        </SwipeRow>
      )}
      {group && <Reached key={group.slug} name={group.name} members={group.members.length} done={reached(credits, group.slug)} />}
      {!group && !asked.length && <p>{t.mileNoGroup}</p>}
      {asked.length > 0 && <p className={group ? "mile-go" : undefined}>{t.adoptAsked(listOf(lang, asked.map((g) => g.name)))}</p>}
      <p className="mile-go"><ButtonLink look={group || asked.length ? "surface" : "pink"} href="/apply">{t.adopt}</ButtonLink></p>
    </>
  );
}

/** The badge you have, and how far the next one is. */
function MyBadge({ stars }: { stars: number }) {
  const t = useWords();
  const badge = badgeFor(stars);
  const next = BADGES[BADGES.indexOf(badge) + 1];
  const top = STARS_FOR.gold;
  return (
    <section className="card my-badge">
      <div className="my-badge-now">
        <Seal badge={badge} size={72} />
        <div>
          <h2>{t.badgeOf(t.badges[badge])}</h2>
          <p><b>{t.stars(stars)}.</b> {next ? t.badgeNext(STARS_FOR[next] - stars, t.badges[next]) : t.badgeTop}</p>
        </div>
      </div>
      <div className="badge-way" style={{ "--far": `${Math.min(100, (stars / top) * 100)}%` } as React.CSSProperties} aria-hidden="true">
        {BADGES.map((b) => <span key={b} className={stars >= STARS_FOR[b] ? "is-on" : undefined} style={{ left: `${(STARS_FOR[b] / top) * 100}%` }}><Seal badge={b} size={36} /><b>{t.badges[b]}</b></span>)}
      </div>
      <p className="muted">{t.badgeHint}</p>
    </section>
  );
}

function Reached({ name, members, done }: { name: string; members: number; done: Milestone[] }) {
  const t = useWords();
  const [open, setOpen] = useState<Milestone>();
  const next = MILESTONES.find((m) => !done.includes(m));
  const line = (m: Milestone) => t.mileLines[m](name, members);
  return (
    <>
      <p className="mile-count">{t.mileCount(name, done.length, MILESTONES.length)}{" "}{next ? t.mileNext(line(next)) : t.mileAll}</p>
      <ul className="mile-cards">
        {MILESTONES.map((m) => {
          const has = done.includes(m);
          const words = <><Star on={has} size={64} /><b>{t.mileTitles[m]}</b><span>{line(m)}</span></>;
          return <li key={m}>{has ? <button type="button" className="mile-card" aria-haspopup="dialog" onClick={() => setOpen(m)}>{words}</button> : <div className="mile-card">{words}</div>}</li>;
        })}
      </ul>
      <p className="muted">{t.mileHint}</p>
      {open && <PictureBox title={t.mileTitles[open]} line={line(open)} group={name} onClose={() => setOpen(undefined)} />}
    </>
  );
}

/** The picture of one milestone, to save and post. */
function PictureBox({ title, line, group, onClose }: { title: string; line: string; group: string; onClose: () => void }) {
  const t = useWords();
  const { mine } = useMyFan();
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => { box.current?.showModal(); box.current?.focus(); }, []);
  const fan = mine?.fan;
  return (
    <dialog ref={box} className="photo-dialog mile-box" aria-labelledby="mile-title" tabIndex={-1} onClose={onClose} onClick={(e) => { if (e.target === box.current) box.current?.close(); }}>
      <div className="photo-dialog-head">
        <h2 id="mile-title">{title}</h2>
        <Button look="quiet" className="round" aria-label={t.close} onClick={() => box.current?.close()}><Icon name="close" /></Button>
      </div>
      {mine && <Picture title={title} line={line} group={group} nickname={fan && !fan.hidden ? fan.nickname : ""} animal={fan?.animal ?? "bunny"} wears={fan?.wears ?? "none"} />}
      {mine && !fan && <p className="muted"><Link href="/fan">{t.mileNoFan}</Link></p>}
    </dialog>
  );
}

function Picture({ title, line, group, nickname, animal, wears }: { title: string; line: string; group: string; nickname: string } & Pick<React.ComponentProps<typeof AnimalFace>, "animal" | "wears">) {
  const t = useWords();
  const art = useRef<HTMLSpanElement>(null);
  const role = t.mileRole(group);
  const draw = useCallback(async (paper: HTMLCanvasElement) => {
    const { drawMilestone } = await import("@/lib/draw-milestone");
    const color = (x: string) => getComputedStyle(document.documentElement).getPropertyValue(x);
    const [star, face] = [".mascot", `.animal-${animal}`].map((x) => art.current!.querySelector<SVGSVGElement>(x)!);
    await drawMilestone(paper, { title, line, star, animal: face, nickname, role, pink: color("--pink"), soft: color("--mile-soft") });
    // What the animal wears is part of its drawing, so a change of it needs a new picture.
    void wears;
  }, [title, line, role, nickname, animal, wears]);
  return (
    <>
      <span ref={art} hidden><Mascot size={200} /><AnimalFace animal={animal} wears={wears} size={48} /></span>
      <SharePicture draw={draw} {...PICTURE} label={`${title}. ${line}`} file="chouchou-milestone.png" link={site} />
    </>
  );
}
