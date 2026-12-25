"use client";

import { useState } from "react";
import { AnimalFace, STAR_24 } from "@/components/art";
import { Mascot } from "@/components/mascot";
import { Button, Icon, Star } from "@/components/ui";
import { everyone, memberId } from "@/lib/data";
import { daysBetween, monthDay, MONTHS, nextBirthdays } from "@/lib/dates";
import { toggle, useSaved } from "@/lib/saved";
import { useToday } from "@/lib/use-today";

const BLANK = "\u00a0";
const countdown = (days: number) => (days === 0 ? "It is today!" : days === 1 ? "1 day to go" : `${days} days to go`);

function Month({ today, start }: { today: Date; start: Date }) {
  const [shown, setShown] = useState({ year: start.getFullYear(), month: start.getMonth() });
  const { year, month } = shown;
  const move = (by: number) => { const d = new Date(year, month + by, 1); setShown({ year: d.getFullYear(), month: d.getMonth() }); };
  const blanks = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();

  return (
    <section className="calendar">
      <div className="calendar-head">
        <h2 aria-live="polite" className="subtitle">{MONTHS[month]} {year}</h2>
        <div className="row">
          <Button className="round" aria-label="Previous month" onClick={() => move(-1)}><Icon name="left" /></Button>
          <Button className="round" aria-label="Next month" onClick={() => move(1)}><Icon name="right" /></Button>
        </div>
      </div>
      <div className="calendar-grid">
        {[..."SMTWTFS"].map((d, i) => <span key={i} aria-hidden="true" className="weekday">{d}</span>)}
        {Array.from({ length: 42 }, (_, i) => {
          const day = i - blanks + 1;
          if (day < 1 || day > days) return <span key={i} className="day" />;
          const who = everyone.filter(({ member: m }) => m.born.month === month + 1 && m.born.day === day);
          const now = daysBetween(today, new Date(year, month, day)) === 0;
          return (
            <span key={i} className={`day${who.length ? " is-birthday" : ""}${now ? " is-today" : ""}`}>
              {who.length > 0 && <svg viewBox="-2 -2 28 28" aria-hidden="true"><path d={STAR_24} /></svg>}
              <span className="day-number">{day}</span>
              {who.length > 0 && <span className="vh">, {who.map(({ member }) => member.name).join(" and ")}&apos;s birthday</span>}
              {now && <span className="vh">, today</span>}
            </span>
          );
        })}
      </div>
      <p className="calendar-key"><Star on /><span className="muted">Birthday</span></p>
    </section>
  );
}

export function BirthdayCalendar() {
  const today = useToday();
  const { reminders } = useSaved();
  const [shown, setShown] = useState(8);
  const [next, ...later] = today ? nextBirthdays(everyone, today) : [];
  const nextId = next && memberId(next.group, next.member);
  const nextOn = Boolean(nextId && reminders.includes(nextId));

  return (
    <>
      <section className="birthday-hero">
        <div className="birthday-hero-text">
          <p>Next birthday{next && `, ${next.group.name}`}</p>
          <h1 className="title">{next ? next.member.name : BLANK}</h1>
          <p className="birthday-when">{next ? monthDay(next.member.born) : BLANK}<br />{next && today ? countdown(daysBetween(today, next.date)) : BLANK}</p>
        </div>
        <Mascot size={220} hat />
        <Button look="track" aria-pressed={nextOn} disabled={!nextId} onClick={() => nextId && toggle("reminders", nextId)}>
          <Icon name="bell" />{nextOn ? "Reminder on" : "Remind me"}
        </Button>
      </section>
      {today && next && (
        <div className="birthday-columns">
          <Month today={today} start={next.date} />
          <section className="coming-up">
            <h2 className="subtitle">Coming up</h2>
            <ul>
              {later.slice(0, shown).map(({ group, member }) => {
                const id = memberId(group, member);
                const on = reminders.includes(id);
                return (
                  <li key={id} className="lively">
                    <AnimalFace animal={member.animal} size={58} feeling={on ? "happy" : undefined} />
                    <span className="coming-up-who"><b>{member.name}</b><span>{monthDay(member.born)}</span><span className="muted">{group.name}</span></span>
                    <Button look={on ? "pink" : "quiet"} className="btn-star" aria-pressed={on} aria-label={on ? `Turn off reminder for ${member.name}` : `Remind me about ${member.name}`} onClick={() => toggle("reminders", id)}>
                      <Icon name="bell" />{on ? "On" : "Remind me"}
                    </Button>
                  </li>
                );
              })}
            </ul>
            {shown < later.length && <Button className="show-more" onClick={() => setShown(shown + 8)}>Show more</Button>}
          </section>
        </div>
      )}
    </>
  );
}
