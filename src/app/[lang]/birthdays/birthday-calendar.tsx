"use client";

import { useState } from "react";
import { AnimalFace, STAR_24 } from "@/components/art";
import { CheerBox } from "@/components/cheer-box";
import { useLang, useWords } from "@/components/lang";
import { Mascot } from "@/components/mascot";
import { BirthdayPhoto } from "@/components/photo";
import { Button, Icon, Star } from "@/components/ui";
import { memberId, type Born, type Group, type Member } from "@/lib/data";
import { daysBetween, firstOf, nextBirthdays } from "@/lib/dates";
import { everyoneIn } from "@/lib/i18n/names";
import { toggle, useSaved } from "@/lib/saved";
import { useToday } from "@/lib/use-today";
import { MyReminders, REMINDERS_ID } from "./my-reminders";

const BLANK = "\u00a0";
type Person = { group: Group; member: Member; born: Born };

/** One month as a calendar. `shown` can be any day in it. */
function Month({ today, shown, onMove }: { today: Date; shown: Date; onMove: (to: Date) => void }) {
  const t = useWords();
  const everyone = everyoneIn(useLang());
  const year = shown.getFullYear();
  const month = shown.getMonth();
  const move = (by: number) => onMove(new Date(year, month + by, 1));
  const blanks = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();

  return (
    <section className="calendar">
      <div className="calendar-head">
        <h2 aria-live="polite" className="subtitle">{t.monthYear(year, month)}</h2>
        <div className="row">
          <Button className="round" aria-label={t.previousMonth} onClick={() => move(-1)}><Icon name="left" /></Button>
          <Button className="round" aria-label={t.nextMonth} onClick={() => move(1)}><Icon name="right" /></Button>
        </div>
      </div>
      <div className="calendar-grid">
        {[...t.weekdays].map((d, i) => <span key={i} aria-hidden="true" className="weekday">{d}</span>)}
        {Array.from({ length: Math.ceil((blanks + days) / 7) * 7 }, (_, i) => {
          const day = i - blanks + 1;
          if (day < 1 || day > days) return <span key={i} className="day" />;
          const who = everyone.filter(({ member: m }) => m.born?.month === month + 1 && m.born.day === day);
          const now = daysBetween(today, new Date(year, month, day)) === 0;
          return (
            <span key={i} className={`day${who.length ? " is-birthday" : ""}${now ? " is-today" : ""}`}>
              {who.length > 0 && <svg viewBox="-2 -2 28 28" aria-hidden="true"><path d={STAR_24} /></svg>}
              <span className="day-number">{day}</span>
              {who.length > 0 && <span className="vh">, {t.birthdayOf(who.map(({ member }) => member.name))}</span>}
              {now && <span className="vh">, {t.today}</span>}
            </span>
          );
        })}
      </div>
      <p className="calendar-key"><Star on /><span className="muted">{t.birthday}</span></p>
    </section>
  );
}

/** Every birthday in one month, in small rows. */
function MonthList({ month, reminders }: { month: number; reminders: string[] }) {
  const t = useWords();
  const people = everyoneIn(useLang()).flatMap(({ group, member }) => (member.born?.month === month + 1 ? [{ group, member, born: member.born }] : [])).sort((a, b) => a.born.day - b.born.day);
  if (people.length === 0) return <p className="month-empty">{t.noBirthdays(month)}</p>;
  return (
    <ul className="month-list">
      {people.map(({ group, member, born }) => {
        const id = memberId(group, member);
        const on = reminders.includes(id);
        return (
          <li key={id} className="lively">
            <span className="month-day"><span className="vh">{t.month(month)} </span>{born.day}</span>
            <AnimalFace animal={member.animal} size={32} feeling={on ? "happy" : undefined} />
            <span className="month-who"><b>{member.name}</b> <span className="muted">{group.name}</span></span>
            <Button look={on ? "pink" : "quiet"} className="round" aria-pressed={on} aria-label={on ? t.stopReminder(member.name) : t.remindAbout(member.name)} onClick={() => toggle("reminders", id)}>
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
  const t = useWords();
  const [page, setPage] = useState(0);
  const tiles = people.slice(page * PAGE, (page + 1) * PAGE);
  return (
    <>
      <ul className="tiles">
        {tiles.map(({ group, member, born }) => {
          const id = memberId(group, member);
          const on = reminders.includes(id);
          return (
            <li key={id} className="lively">
              <AnimalFace animal={member.animal} size={28} feeling={on ? "happy" : undefined} />
              <b>{member.name}</b>
              <button type="button" className="tile-bell" aria-pressed={on} aria-label={on ? t.stopReminder(member.name) : t.remindAbout(member.name)} onClick={() => toggle("reminders", id)}>
                <Icon name="bell" size={20} />
              </button>
              <span className="tile-when"><span>{t.shortDay(born)}</span> <span className="muted">{group.name}</span></span>
            </li>
          );
        })}
      </ul>
      <div className="tiles-pager">
        <Button className="round" aria-label={t.earlier} disabled={page === 0} onClick={() => setPage(page - 1)}><Icon name="left" /></Button>
        <span aria-live="polite">{t.range(t.shortDay(tiles[0].born), t.shortDay(tiles[tiles.length - 1].born))}</span>
        <Button className="round" aria-label={t.later} disabled={(page + 1) * PAGE >= people.length} onClick={() => setPage(page + 1)}><Icon name="right" /></Button>
      </div>
    </>
  );
}

export function BirthdayCalendar() {
  const lang = useLang();
  const t = useWords();
  const today = useToday();
  const { reminders } = useSaved();
  const [byMonth, setByMonth] = useState(false);
  const [picked, setPicked] = useState<Date>(); // The month chosen with the arrows. Starts at the next birthday.
  const people = today ? nextBirthdays(everyoneIn(lang), today) : [];
  const stars = firstOf(people);
  const later = people.slice(stars.length);
  const next = stars.at(0);
  const ids = stars.map(({ group, member }) => memberId(group, member));
  const month = picked ?? next?.date;
  const nextOn = ids.length > 0 && ids.every((id) => reminders.includes(id));

  return (
    <>
      <section className="birthday-hero">
        <div className="birthday-hero-text">
          <p>{t.nextBirthday}{next && `, ${t.listed([...new Set(stars.map((s) => s.group.name))])}`}</p>
          <h1 className={stars.length > 1 ? "title is-shared" : "title"}><span className="vh">{t.birthdays}: </span>{next ? t.listed(stars.map((s) => s.member.name)) : BLANK}</h1>
          <p className="birthday-when">{next ? t.day(next.born) : BLANK}<br />{next && today ? t.toGo(daysBetween(today, next.date)) : BLANK}</p>
        </div>
        <div className="birthday-stage">
          {stars.map(({ group, member }) => <BirthdayPhoto key={memberId(group, member)} group={group} member={member} />)}
          <Mascot size={220} hat />
        </div>
        <div className="birthday-hero-buttons">
          <Button look="track" aria-pressed={nextOn} disabled={!next} onClick={() => ids.filter((id) => reminders.includes(id) === nextOn).forEach((id) => toggle("reminders", id))}>
            <Icon name="bell" />{nextOn ? t.reminderOn : t.remindMe}
          </Button>
          {nextOn && <a href={`#${REMINDERS_ID}`} className="btn btn-surface"><Icon name="birthdays" />{t.addToCalendar}</a>}
        </div>
      </section>
      {today && next && daysBetween(today, next.date) === 0 && stars.map(({ group, member }) => <CheerBox key={memberId(group, member)} id={memberId(group, member)} name={member.name} born={member.born} />)}
      {today && month && (
        <div className="birthday-columns">
          <Month today={today} shown={month} onMove={setPicked} />
          <section className="coming-up">
            <div className="coming-up-head">
              <h2 className="subtitle">{byMonth ? t.allOf(month.getMonth()) : t.comingUp}</h2>
              <div role="group" aria-label={t.chooseView} className="view-switch">
                <button type="button" aria-pressed={!byMonth} onClick={() => setByMonth(false)}>{t.nextUp}</button>
                <button type="button" aria-pressed={byMonth} onClick={() => setByMonth(true)}>{t.monthView}</button>
              </div>
            </div>
            {byMonth ? <MonthList month={month.getMonth()} reminders={reminders} /> : <NextUp people={later} reminders={reminders} />}
          </section>
        </div>
      )}
      {today && <MyReminders people={people.filter(({ group, member }) => reminders.includes(memberId(group, member)))} />}
    </>
  );
}
