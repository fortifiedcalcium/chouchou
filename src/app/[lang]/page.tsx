import { GroupShowcase } from "@/components/group-showcase";
import { pageMetadata } from "@/components/shell";
import { ButtonLink, Icon } from "@/components/ui";
import type { Lang } from "@/lib/i18n/lang";
import { groupsIn } from "@/lib/i18n/names";
import { words } from "@/lib/i18n/words";

type Props = { params: Promise<{ lang: string }> };

export const generateMetadata = async ({ params }: Props) => pageMetadata((await params).lang as Lang, "/");

export default async function Home({ params }: Props) {
  const lang = (await params).lang as Lang;
  const t = words[lang];
  return (
    <main className="home">
      <div className="hero">
        <h1><img src="/logo.svg" alt="Chouchou" width={720} height={227} /></h1>
        <p>{t.tagline}</p>
        <div className="row">
          <ButtonLink look="pink" href="/groups" className="btn-big">{t.browseGroups}<Icon name="right" /></ButtonLink>
          <ButtonLink href="/poll" className="btn-big">{t.voteForFavorite}</ButtonLink>
        </div>
      </div>
      <GroupShowcase group={groupsIn(lang)[0]} heading="h2" />
    </main>
  );
}
