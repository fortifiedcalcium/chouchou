import { pageMetadata } from "@/components/shell";
import type { Lang } from "@/lib/i18n/lang";
import { words } from "@/lib/i18n/words";
import { BirthdayCalendar } from "./birthday-calendar";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props) {
  const lang = (await params).lang as Lang;
  return pageMetadata(lang, "/birthdays", words[lang].birthdays, words[lang].previewBirthdays);
}

export default function Page(_: Props) {
  return <main><BirthdayCalendar /></main>;
}
