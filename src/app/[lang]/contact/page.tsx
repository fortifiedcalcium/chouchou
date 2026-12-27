import { pageMetadata } from "@/components/shell";
import type { Lang } from "@/lib/i18n/lang";
import { words } from "@/lib/i18n/words";
import { Contact } from "./contact";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props) {
  const lang = (await params).lang as Lang;
  return pageMetadata(lang, "/contact", words[lang].contact, words[lang].contactWhy);
}

export default function Page(_: Props) {
  return <main><Contact /></main>;
}
