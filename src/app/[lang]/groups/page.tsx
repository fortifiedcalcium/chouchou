import { pageMetadata } from "@/components/shell";
import { groups } from "@/lib/data";
import type { Lang } from "@/lib/i18n/lang";
import { words } from "@/lib/i18n/words";
import { GroupPicker } from "./group-picker";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props) {
  const lang = (await params).lang as Lang;
  return pageMetadata(lang, "/groups", words[lang].seo.groups, words[lang].listed(groups.map((g) => g.name)));
}

export default function Page(_: Props) {
  return <main><GroupPicker /></main>;
}
