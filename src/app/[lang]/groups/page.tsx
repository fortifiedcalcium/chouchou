import { pageMetadata } from "@/components/shell";
import type { Lang } from "@/lib/i18n/lang";
import { words } from "@/lib/i18n/words";
import { GroupPicker } from "./group-picker";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props) {
  const lang = (await params).lang as Lang;
  return pageMetadata(lang, "/groups", words[lang].groups);
}

export default function Page(_: Props) {
  return <main><GroupPicker /></main>;
}
