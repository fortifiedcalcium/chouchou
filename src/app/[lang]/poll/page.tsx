import { pageMetadata } from "@/components/shell";
import type { Lang } from "@/lib/i18n/lang";
import { groupsIn } from "@/lib/i18n/names";
import { words } from "@/lib/i18n/words";
import { FavoritePoll } from "./favorite-poll";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props) {
  const lang = (await params).lang as Lang;
  return pageMetadata(lang, "/poll", words[lang].favoritePoll);
}

export default async function Page({ params }: Props) {
  return <main><FavoritePoll group={groupsIn((await params).lang as Lang)[0]} /></main>;
}
