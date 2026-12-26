"use client";

import { useState, type ReactNode } from "react";
import { coverSlot, memberId, memberSlot, type Group } from "@/lib/data";
import { edited } from "@/lib/fact-edits";
import { feel } from "@/lib/feel";
import { firstOf, nextBirthdays } from "@/lib/dates";
import { toggle, useSaved } from "@/lib/saved";
import { useEdits } from "@/lib/use-edits";
import { useToday } from "@/lib/use-today";
import { STAR_24 } from "./art";
import { GroupFrom } from "./group-from";
import { useLang, useWords } from "./lang";
import { Mascot } from "./mascot";
import { BirthdayPhoto, Frame, Photo, WeekPhoto } from "./photo";
import { SwipeRow } from "./swipe-row";
import { Bubble, ButtonLink, Icon, StarButton } from "./ui";

function SheetStar({ on }: { on: boolean }) {
  return (
    <svg viewBox="-2 -2 28 28" width="28" height="28" aria-hidden="true">
      <path d={STAR_24} fill={on ? "var(--yellow)" : "none"} stroke="var(--mascot-edge)" strokeWidth="1.8" strokeLinejoin="round" />
      {on && (
        <g transform="translate(12 11.5) scale(0.52)">
          <circle cx="-5" r="1.9" fill="var(--ink)" /><circle cx="5" r="1.9" fill="var(--ink)" />
          <path d="M-2.5 3q2.5 2.6 5 0" fill="none" stroke="var(--ink)" strokeWidth="1.7" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

/** A group with its members, the mascot's comment and the latest releases. Used on Home and on the group page. */
export function GroupShowcase({ group, heading: Heading, weekly, children }: { group: Group; heading: "h1" | "h2"; weekly?: boolean; children?: ReactNode }) {
  const t = useWords();
  const { members } = group;
  const lang = useLang();
  const edits = useEdits(group.slug);
  const line = edited(edits, group.slug, "About", lang, group.about)?.replace(/ (?=\d)/g, "\u00a0"); // Keeps a date on one line.
  const release = { title: edited(edits, group.slug, "Latest release", lang, group.release.title), detail: edited(edits, group.slug, "Kind of release", lang, group.release.detail) };
  const saved = useSaved();
  const today = useToday();
  const [tapped, setTapped] = useState<string>();

  const has = (id: string) => saved.stickers.includes(id);
  const ids = members.map((m) => memberId(group, m));
  const count = ids.filter(has).length;
  const total = ids.length;

  // The mascot talks about the member you tapped, or the one you collected last.
  const aboutId = tapped ?? saved.stickers.findLast((id) => ids.includes(id));
  const about = members.find((m) => memberId(group, m) === aboutId);
  const happy = !aboutId || has(aboutId);
  const say = count === total ? t.foundEveryone : happy ? t.newSticker : t.seeYou;
  const solos = members.map((m) => ({ ...m, solo: edited(edits, memberId(group, m), "Solo release", lang, m.solo) })).filter((m) => m.solo);
  const positions = about && edited(edits, memberId(group, about), "Positions", lang, t.listed(about.positions));
  const birthdays = today ? firstOf(nextBirthdays(members.map((member) => ({ member })), today)) : [];

  return (
    <>
      <section className="showcase">
        <div className="showcase-head">
          <div className="showcase-title">
            {weekly && <WeekPhoto group={group} />}
            <div>
              {weekly && <p className="week-label">{t.groupOfTheWeek}</p>}
              <Heading className="group-title">{group.name}</Heading>
              <GroupFrom country={group.country} />
              <p className="desktop-only">{line}</p>
            </div>
          </div>
          <div className="row">
            <StarButton on={saved.follows.includes(group.slug)} yes={t.following} no={t.follow} onLook="surface" onClick={() => toggle("follows", group.slug)} />
            <ButtonLink look="pink" href={`/groups/${group.slug}/${members[0].slug}`} className="desktop-only">{t.seeProfiles}<Icon name="right" /></ButtonLink>
          </div>
        </div>
        <p className="phone-only showcase-about">{line}</p>
        <SwipeRow className="showcase-members">
          {members.map((m) => {
            const id = memberId(group, m);
            return (
              <div key={id} className="showcase-member lively">
                <div className="pop" style={{ transform: has(id) ? "scale(1.05)" : undefined }}>
                  <Frame className="frame-home" shape={m.shape} tint={m.tint} animal={m.animal} feeling={has(id) ? "happy" : undefined}>
                    <Photo slot={memberSlot(group, m)} label={t.photo} alt={m.name} />
                  </Frame>
                </div>
                <div className="showcase-name">{m.name}</div>
                <StarButton on={has(id)} yes={t.collected} no={t.collect} name={t.withName(has(id) ? t.collected : t.collect, m.name)} last={count === total - 1} onClick={() => { if (has(id)) feel("sad"); setTapped(id); toggle("stickers", id); }} />
              </div>
            );
          })}
        </SwipeRow>
      </section>

      <section className="comment" aria-label={t.mySheet}>
        <Mascot size={170} mood={happy ? "happy" : "calm"} />
        <Bubble className="comment-bubble">
          <div aria-live="polite" className="comment-text">
            {about ? (
              <><div className="comment-say">{say}</div><div className="comment-name">{about.name}</div><div>{positions && positions + t.stop}{about.born && t.born(about.born)}</div></>
            ) : (
              <><div className="comment-name">{t.sheetEmpty}</div><div>{t.sheetEmptyHint}</div></>
            )}
          </div>
        </Bubble>
        <div className="comment-sheet">
          <div className="comment-count">
            <span>{t.mySheetCount(count, total)}</span>
            <span className="sheet-stars">{ids.map((id, i) => <SheetStar key={id} on={i < count} />)}</span>
          </div>
          <ButtonLink look="pink" href={`/stickers/${group.slug}`}>{t.openSheet}<Icon name="right" /></ButtonLink>
        </div>
      </section>

      <div className="phone-only showcase-links">
        <ButtonLink href={`/groups/${group.slug}/${members[0].slug}`}>{t.seeProfiles}</ButtonLink>
        <ButtonLink href={`/poll/${group.slug}`}>{t.voteNow}</ButtonLink>
      </div>

      <section aria-label={t.releases} className="facts">
        <div className="card release">
          <div className="cover"><Photo slot={coverSlot(group)} label={t.cover} alt={t.coverOf(release.title)} /></div>
          <div>
            <div className="muted">{t.latestRelease}</div>
            <div className={/\S{9}/.test(release.title ?? "") ? "release-title is-long" : "release-title"}>{release.title}</div>
            <div>{release.detail}</div>
          </div>
        </div>
        {solos.length > 0 && (
          <div className="card solos">
            <h3>{t.soloReleases}</h3>
            <dl>{solos.map((m) => <div key={m.slug}><dt>{m.name}</dt><dd>{m.solo}</dd></div>)}</dl>
          </div>
        )}
        {members.some((m) => m.born) && <div className="card next-birthday">
          <div className="next-photos">{birthdays.map(({ member }) => <BirthdayPhoto key={member.slug} group={group} member={member} />)}</div>
          <div>{t.nextBirthday}</div>
          <div className="next-name">{birthdays.length ? t.listed(birthdays.map((b) => b.member.name)) : "\u00a0"}</div>
          <div className="next-date">{birthdays.length ? t.day(birthdays[0].born) : "\u00a0"}</div>
          <ButtonLink look="track" href="/birthdays">{t.seeCalendar}<Icon name="right" /></ButtonLink>
        </div>}
      </section>
      {children}
      <p className="fine-print">{t.fanMadeSample(group.name, group.agency)}</p>
    </>
  );
}
