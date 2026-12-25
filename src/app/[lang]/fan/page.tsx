import { Suspense } from "react";
import { pageMetadata } from "@/components/shell";
import type { Lang } from "@/lib/i18n/lang";
import { words } from "@/lib/i18n/words";
import { Fan } from "./fan";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props) {
  const lang = (await params).lang as Lang;
  // Kept out of search engines: a card is for the people it was given to.
  return { ...pageMetadata(lang, "/fan", words[lang].fanCard), robots: { index: false, follow: false }, referrer: "same-origin" as const };
}

/** One pre-built page for every card. The code after ?id= is read in the browser. */
export default function Page(_: Props) {
  return <main><Suspense><Fan /></Suspense></main>;
}
