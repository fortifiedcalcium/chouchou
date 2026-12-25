"use client";

import { useState, type ReactNode } from "react";
import { coverSlot, memberId, memberSlot, type Group } from "@/lib/data";
import { feel } from "@/lib/feel";
import { fullDate, monthDay, nextBirthdays } from "@/lib/dates";
import { toggle, useSaved } from "@/lib/saved";
import { useToday } from "@/lib/use-today";
import { STAR_24 } from "./art";
import { Mascot } from "./mascot";
import { Frame, Photo } from "./photo";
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
export function GroupShowcase({ group, heading: Heading, children }: { group: Group; heading: "h1" | "h2"; children?: ReactNode }) {
  const { members } = group;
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
  const say = count === total ? "You found everyone!" : happy ? "Yay, a new sticker on your sheet!" : "Aw, see you again soon!";
  const solos = members.filter((m) => m.solo);
  const next = today && nextBirthdays(members.map((member) => ({ member })), today)[0];

  return (
    <>
      <section className="showcase">
        <div className="showcase-head">
          <div>
            <Heading className="group-title">{group.name}</Heading>
            <p className="desktop-only">{group.about}</p>
          </div>
          <div className="row">
            <StarButton on={saved.follows.includes(group.slug)} yes="Following" no="Follow" onLook="surface" onClick={() => toggle("follows", group.slug)} />
            <ButtonLink look="pink" href={`/groups/${group.slug}/${members[0].slug}`} className="desktop-only">See profiles<Icon name="right" /></ButtonLink>
          </div>
        </div>
        <p className="phone-only showcase-about">{group.about}</p>
        <div className="showcase-members">
          {members.map((m) => {
            const id = memberId(group, m);
            return (
              <div key={id} className="showcase-member lively">
                <div className="pop" style={{ transform: has(id) ? "scale(1.05)" : undefined }}>
                  <Frame className="frame-home" shape={m.shape} tint={m.tint} animal={m.animal} feeling={has(id) ? "happy" : undefined}>
                    <Photo slot={memberSlot(group, m)} label="Photo" alt={m.name} />
                  </Frame>
                </div>
                <div className="showcase-name">{m.name}</div>
                <StarButton on={has(id)} yes="Collected" no="Collect" name={m.name} last={count === total - 1} onClick={() => { if (has(id)) feel("sad"); setTapped(id); toggle("stickers", id); }} />
              </div>
            );
          })}
        </div>
      </section>

      <section className="comment" aria-label="My sheet">
        <Mascot size={170} mood={happy ? "happy" : "calm"} />
        <Bubble className="comment-bubble">
          <div aria-live="polite" className="comment-text">
            {about ? (
              <><div className="comment-say">{say}</div><div className="comment-name">{about.name}</div><div>{about.positions.length > 0 && `${about.positions.join(", ")}. `}Born {fullDate(about.born)}.</div></>
            ) : (
              <><div className="comment-name">Your sheet is empty</div><div>Tap Collect to put your favorites on your sheet.</div></>
            )}
          </div>
        </Bubble>
        <div className="comment-sheet">
          <div className="comment-count">
            <span>My sheet, {count} of {total}</span>
            <span className="sheet-stars">{ids.map((id, i) => <SheetStar key={id} on={i < count} />)}</span>
          </div>
          <ButtonLink look="pink" href={`/stickers/${group.slug}`}>Open my sheet<Icon name="right" /></ButtonLink>
        </div>
      </section>

      <div className="phone-only showcase-links">
        <ButtonLink href={`/groups/${group.slug}/${members[0].slug}`}>See profiles</ButtonLink>
        <ButtonLink href={`/poll/${group.slug}`}>Vote now</ButtonLink>
      </div>

      <section aria-label="Releases and birthdays" className="facts">
        <div className="card release">
          <div className="cover"><Photo slot={coverSlot(group)} label="Cover" alt={`${group.release.title} cover`} /></div>
          <div>
            <div className="muted">Latest group release</div>
            <div className="release-title">{group.release.title}</div>
            <div>{group.release.detail}</div>
          </div>
        </div>
        {solos.length > 0 && (
          <div className="card solos">
            <h3>Solo releases</h3>
            <dl>{solos.map((m) => <div key={m.slug}><dt>{m.name}</dt><dd>{m.solo}</dd></div>)}</dl>
          </div>
        )}
        <div className="card next-birthday">
          <div>Next birthday</div>
          <div className="next-name">{next ? next.member.name : "\u00a0"}</div>
          <div className="next-date">{next ? monthDay(next.member.born) : "\u00a0"}</div>
          <ButtonLink look="track" href="/birthdays">See calendar<Icon name="right" /></ButtonLink>
        </div>
      </section>
      {children}
      <p className="fine-print">Fan-made sample. Not affiliated with {group.name} or {group.agency}.{group.source && <> Facts from <a href={group.source}>Kprofiles</a>.</>}</p>
    </>
  );
}
