import { GroupOfTheWeek } from "@/components/group-of-the-week";
import { HomeSearch } from "@/components/home-search";
import { BigLogo } from "@/components/logo";
import { pageMetadata } from "@/components/shell";
import { ButtonLink, Icon } from "@/components/ui";
import type { Lang } from "@/lib/i18n/lang";
import { words } from "@/lib/i18n/words";

type Props = { params: Promise<{ lang: string }> };

export const generateMetadata = async ({ params }: Props) => pageMetadata((await params).lang as Lang, "/");

export default async function Home({ params }: Props) {
  const lang = (await params).lang as Lang;
  const t = words[lang];
  return (
    <main className="home">
      <div className="hero">
        <h1><BigLogo /></h1>
        <p>{t.tagline}</p>
        <div className="row">
          <ButtonLink look="pink" href="/groups" className="btn-big">{t.browseGroups}<Icon name="right" /></ButtonLink>
          <ButtonLink href="/poll" className="btn-big">{t.voteForFavorite}</ButtonLink>
        </div>
      </div>
      <HomeSearch />
      <GroupOfTheWeek />
    </main>
  );
}
