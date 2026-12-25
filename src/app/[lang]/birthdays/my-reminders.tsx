"use client";

import { AnimalFace } from "@/components/art";
import { useLang, useWords } from "@/components/lang";
import { SwipeRow } from "@/components/swipe-row";
import { Button, Icon } from "@/components/ui";
import { calendarFile, googleLink, type Birthday } from "@/lib/calendar-file";
import { memberId } from "@/lib/data";
import { celebrate } from "@/lib/feel";
import { inLang } from "@/lib/i18n/lang";

export const REMINDERS_ID = "reminders";

/** The birthdays with their bell on, and the ways to put them in a calendar, which does the reminding. */
export function MyReminders({ people }: { people: Birthday[] }) {
  const lang = useLang();
  const t = useWords();
  const words = {
    title: (b: Birthday) => `${t.birthdayOf([b.member.name])} (${b.group.name})`,
    link: (path: string) => `${window.location.origin}${inLang(lang, path)}`,
  };

  const save = (button: Element) => {
    const url = URL.createObjectURL(new Blob([calendarFile(people, words)], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "chouchou-birthdays.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    celebrate(button);
  };

  return (
    <section id={REMINDERS_ID} tabIndex={-1} aria-labelledby="reminders-title" className="my-reminders">
      <div className="my-reminders-top">
        <div>
          <h2 id="reminders-title" className="subtitle">{t.myReminders}</h2>
          <p role="status">{people.length ? t.remindersPicked(people.length) : t.noReminders}</p>
        </div>
        {people.length > 0 && <Button look="pink" onClick={(e) => save(e.currentTarget)}><Icon name="birthdays" />{t.addToCalendar}</Button>}
      </div>
      {people.length > 0 && (
        <>
          <p className="muted">{t.calendarNote}</p>
          <h3>{t.googleCalendar}</h3>
          <p className="muted">{t.googleNote}</p>
          <SwipeRow className="google-row">
            {people.map((b) => (
              <a key={memberId(b.group, b.member)} href={googleLink(b, words)} target="_blank" rel="noopener noreferrer" className="btn btn-quiet">
                <AnimalFace animal={b.member.animal} size={28} />{b.member.name} <span className="google-day">{t.shortDay(b.member.born)}</span><span className="vh"> {t.opensGoogle}</span>
              </a>
            ))}
          </SwipeRow>
        </>
      )}
    </section>
  );
}
