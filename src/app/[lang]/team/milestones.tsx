"use client";

import { useCallback, useRef, useState } from "react";
import { AnimalFace } from "@/components/art";
import { Link, useLang, useWords } from "@/components/lang";
import { Mascot } from "@/components/mascot";
import { SharePicture } from "@/components/share-picture";
import { SwipeRow } from "@/components/swipe-row";
import { Button, ButtonLink, Star } from "@/components/ui";
import type { Adoption } from "@/lib/adopt-rules";
import { listOf } from "@/lib/i18n/lang";
import { groupsIn } from "@/lib/i18n/names";
import { MILESTONES, PICTURE, reached, type Credit, type Milestone } from "@/lib/milestone-rules";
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

function Reached({ name, members, done }: { name: string; members: number; done: Milestone[] }) {
  const t = useWords();
  const { mine } = useMyFan();
  const [picked, setPicked] = useState<Milestone>();
  const shown = picked ?? done.at(-1);
  const next = MILESTONES.find((m) => !done.includes(m));
  const line = (m: Milestone) => t.mileLines[m](name, members);
  const fan = mine?.fan;
  return (
    <>
      <p>{t.mileCount(name, done.length, MILESTONES.length)}{" "}{next ? t.mileNext(line(next)) : t.mileAll}</p>
      <div className={shown ? "miles has-picture" : "miles"}>
        <div>
          <ul>
            {MILESTONES.map((m) => {
              const words = <><Star on={done.includes(m)} size={40} /><span><b>{t.mileTitles[m]}</b><span>{line(m)}</span></span></>;
              return <li key={m}>{done.includes(m) ? <button type="button" aria-pressed={m === shown} onClick={() => setPicked(m)}>{words}</button> : <div>{words}</div>}</li>;
            })}
          </ul>
          <p className="muted">{t.mileHint}</p>
        </div>
        {shown && mine && (
          <div>
            <Picture title={t.mileTitles[shown]} line={line(shown)} group={name} nickname={fan && !fan.hidden ? fan.nickname : ""} animal={fan?.animal ?? "bunny"} wears={fan?.wears ?? "none"} />
            {!fan && <p className="muted"><Link href="/fan">{t.mileNoFan}</Link></p>}
          </div>
        )}
      </div>
    </>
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
