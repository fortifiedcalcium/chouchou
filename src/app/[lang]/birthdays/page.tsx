import { pageMetadata } from "@/components/shell";
import { memberHref, memberId } from "@/lib/data";
import { inLang, type Lang } from "@/lib/i18n/lang";
import { everyoneIn } from "@/lib/i18n/names";
import { words } from "@/lib/i18n/words";
import { BirthdayCalendar } from "./birthday-calendar";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props) {
  const lang = (await params).lang as Lang;
  return pageMetadata(lang, "/birthdays", words[lang].seo.birthdays, words[lang].previewBirthdays);
}

export default async function Page({ params }: Props) {
  const lang = (await params).lang as Lang;
  const people = everyoneIn(lang).flatMap(({ group, member }) => (member.born ? [{ group, member, born: member.born }] : [])).sort((a, b) => a.born.month - b.born.month || a.born.day - b.born.day);
  return (
    <main>
      <BirthdayCalendar />
      {/* The calendar needs the day of today, so it is drawn in the browser. Whoever reads the page without that still finds every birthday. */}
      <noscript>
        <ul>{people.map(({ group, member, born }) => <li key={memberId(group, member)}><a href={inLang(lang, memberHref(group, member))}>{member.name} ({group.name})</a>: {words[lang].day(born)}</li>)}</ul>
      </noscript>
    </main>
  );
}
