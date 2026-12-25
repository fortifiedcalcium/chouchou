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
type Person = (typeof everyone)[number];
const shortDay = (born: { month: number; day: number }) => `${MONTHS[born.month - 1].slice(0, 3)} ${born.day}`;
const countdown = (days: number) => (days === 0 ? "It is today!" : days === 1 ? "1 day to go" : `${days} days to go`);

/** One month as a calendar. `shown` can be any day in it. */
function Month({ today, shown, onMove }: { today: Date; shown: Date; onMove: (to: Date) => void }) {
  const year = shown.getFullYear();
  const month = shown.getMonth();
  const move = (by: number) => onMove(new Date(year, month + by, 1));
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

/** Every birthday in one month, in small rows. */
function MonthList({ month, reminders }: { month: number; reminders: string[] }) {
  const people = everyone.filter(({ member }) => member.born.month === month + 1).sort((a, b) => a.member.born.day - b.member.born.day);
  if (people.length === 0) return <p className="month-empty">No birthdays in {MONTHS[month]}.</p>;
  return (
    <ul className="month-list">
      {people.map(({ group, member }) => {
        const id = memberId(group, member);
        const on = reminders.includes(id);
        return (
          <li key={id} className="lively">
            <span className="month-day"><span className="vh">{MONTHS[month]} </span>{member.born.day}</span>
            <AnimalFace animal={member.animal} size={32} feeling={on ? "happy" : undefined} />
            <span className="month-who"><b>{member.name}</b> <span className="muted">{group.name}</span></span>
            <Button look={on ? "pink" : "quiet"} className="round" aria-pressed={on} aria-label={on ? `Turn off reminder for ${member.name}` : `Remind me about ${member.name}`} onClick={() => toggle("reminders", id)}>
              <Icon name="bell" />
            </Button>
          </li>
        );
      })}
    </ul>
  );
}

const PAGE = 12;

/** Everyone else in birthday order, as small tiles. The arrows swap the tiles, so the list never grows longer. */
function NextUp({ people, reminders }: { people: Person[]; reminders: string[] }) {
  const [page, setPage] = useState(0);
  const tiles = people.slice(page * PAGE, (page + 1) * PAGE);
  return (
    <>
      <ul className="tiles">
        {tiles.map(({ group, member }) => {
          const id = memberId(group, member);
          const on = reminders.includes(id);
          return (
            <li key={id} className="lively">
              <AnimalFace animal={member.animal} size={28} feeling={on ? "happy" : undefined} />
              <b>{member.name}</b>
              <button type="button" className="tile-bell" aria-pressed={on} aria-label={on ? `Turn off reminder for ${member.name}` : `Remind me about ${member.name}`} onClick={() => toggle("reminders", id)}>
                <Icon name="bell" size={20} />
              </button>
              <span className="tile-when"><span>{shortDay(member.born)}</span> <span className="muted">{group.name}</span></span>
            </li>
          );
        })}
      </ul>
      <div className="tiles-pager">
        <Button className="round" aria-label="Earlier birthdays" disabled={page === 0} onClick={() => setPage(page - 1)}><Icon name="left" /></Button>
        <span aria-live="polite">{shortDay(tiles[0].member.born)} to {shortDay(tiles[tiles.length - 1].member.born)}</span>
        <Button className="round" aria-label="Later birthdays" disabled={(page + 1) * PAGE >= people.length} onClick={() => setPage(page + 1)}><Icon name="right" /></Button>
      </div>
    </>
  );
}

export function BirthdayCalendar() {
  const today = useToday();
  const { reminders } = useSaved();
  const [byMonth, setByMonth] = useState(false);
  const [picked, setPicked] = useState<Date>(); // The month chosen with the arrows. Starts at the next birthday.
  const [next, ...later] = today ? nextBirthdays(everyone, today) : [];
  const nextId = next && memberId(next.group, next.member);
  const month = picked ?? next?.date;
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
      {today && month && (
        <div className="birthday-columns">
          <Month today={today} shown={month} onMove={setPicked} />
          <section className="coming-up">
            <div className="coming-up-head">
              <h2 className="subtitle">{byMonth ? `All of ${MONTHS[month.getMonth()]}` : "Coming up"}</h2>
              <div role="group" aria-label="Choose a view" className="view-switch">
                <button type="button" aria-pressed={!byMonth} onClick={() => setByMonth(false)}>Next up</button>
                <button type="button" aria-pressed={byMonth} onClick={() => setByMonth(true)}>Month</button>
              </div>
            </div>
            {byMonth ? <MonthList month={month.getMonth()} reminders={reminders} /> : <NextUp people={later} reminders={reminders} />}
          </section>
        </div>
      )}
    </>
  );
}
