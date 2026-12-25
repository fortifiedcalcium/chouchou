import { pageMetadata } from "@/components/shell";
import type { Lang } from "@/lib/i18n/lang";
import { words } from "@/lib/i18n/words";
import { TeamPage } from "./team";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props) {
  const lang = (await params).lang as Lang;
  return { ...pageMetadata(lang, "/team", words[lang].team), robots: { index: false } };
}

export default function Page(_: Props) {
  return <main><TeamPage /></main>;
}
