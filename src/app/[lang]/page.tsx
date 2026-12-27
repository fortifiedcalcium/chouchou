import { GroupOfTheWeek } from "@/components/group-of-the-week";
import { Wish } from "@/components/season";
import { SiteSearch } from "@/components/site-search";
import { BigLogo } from "@/components/logo";
import { Labels } from "@/components/labels";
import { pageMetadata } from "@/components/shell";
import { ButtonLink, Icon } from "@/components/ui";
import { groups } from "@/lib/data";
import type { Lang } from "@/lib/i18n/lang";
import { words } from "@/lib/i18n/words";
import { siteLabels } from "@/lib/seo";
import { turnAt } from "@/lib/week";

type Props = { params: Promise<{ lang: string }> };

export const generateMetadata = async ({ params }: Props) => pageMetadata((await params).lang as Lang, "/");

export default async function Home({ params }: Props) {
  const lang = (await params).lang as Lang;
  const t = words[lang];
  return (
    <main className="home">
      <Labels of={siteLabels(lang)} />
      <div className="hero">
        <Wish />
        <h1><BigLogo /></h1>
        <p>{t.tagline}</p>
        <div className="row">
          <ButtonLink look="pink" href="/groups" className="btn-big">{t.browseGroups}<Icon name="right" /></ButtonLink>
          <ButtonLink href="/poll" className="btn-big">{t.voteForFavorite}</ButtonLink>
        </div>
      </div>
      <SiteSearch />
      <GroupOfTheWeek built={turnAt(Date.now(), groups.length)} />
    </main>
  );
}
