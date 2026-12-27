import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EditButton } from "@/components/edit-page";
import { FactList } from "@/components/fact-list";
import { GroupShowcase } from "@/components/group-showcase";
import { Keeper } from "@/components/keeper";
import { Labels } from "@/components/labels";
import { PageExtra } from "@/components/page-extra";
import { pageMetadata } from "@/components/shell";
import { Thanks } from "@/components/thanks";
import { ButtonLink, Icon } from "@/components/ui";
import { groups } from "@/lib/data";
import { factsAboutGroup } from "@/lib/facts";
import type { Lang } from "@/lib/i18n/lang";
import { findGroupIn } from "@/lib/i18n/names";
import { words } from "@/lib/i18n/words";
import { groupLabels } from "@/lib/seo";

type Props = { params: Promise<{ lang: string; group: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => groups.map((g) => ({ group: g.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, group } = await params;
  const found = findGroupIn(lang as Lang, group);
  if (!found) return {};
  const t = words[lang as Lang];
  return pageMetadata(lang as Lang, `/groups/${group}`, t.seo.group(found.name), `${found.about} ${t.listed(found.members.map((m) => m.name))}`);
}

export default async function GroupPage({ params }: Props) {
  const { lang: l, group: slug } = await params;
  const lang = l as Lang;
  const t = words[lang];
  const group = findGroupIn(lang, slug);
  if (!group) notFound();
  return (
    <main className="group-page">
      <Labels of={groupLabels(lang, t, group)} />
      <ButtonLink href="/groups"><Icon name="left" />{t.groups}</ButtonLink>
      <EditButton about={group.slug} />
      <GroupShowcase group={group} heading="h1">
        <FactList title={t.aboutName(group.name)} facts={factsAboutGroup(lang, group)} about={group.slug} />
        <PageExtra about={group.slug} name={group.name} />
        <Keeper group={group.slug} name={group.name} />
        <Thanks about={group.slug} />
      </GroupShowcase>
    </main>
  );
}
