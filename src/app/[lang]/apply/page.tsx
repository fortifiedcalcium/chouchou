import { pageMetadata } from "@/components/shell";
import type { Lang } from "@/lib/i18n/lang";
import { words } from "@/lib/i18n/words";
import { Apply } from "./apply";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props) {
  const lang = (await params).lang as Lang;
  return pageMetadata(lang, "/apply", words[lang].apply, words[lang].applyWhy);
}

export default function Page(_: Props) {
  return <main><Apply /></main>;
}
