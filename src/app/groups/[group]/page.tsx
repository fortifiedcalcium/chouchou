import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FactList } from "@/components/fact-list";
import { GroupShowcase } from "@/components/group-showcase";
import { ButtonLink, Icon } from "@/components/ui";
import { findGroup, groups } from "@/lib/data";
import { factsAboutGroup } from "@/lib/facts";

type Props = { params: Promise<{ group: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => groups.map((g) => ({ group: g.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: findGroup((await params).group)?.name };
}

export default async function GroupPage({ params }: Props) {
  const group = findGroup((await params).group);
  if (!group) notFound();
  return (
    <main className="group-page">
      <ButtonLink href="/groups"><Icon name="left" />Groups</ButtonLink>
      <GroupShowcase group={group} heading="h1">
        <FactList title={`About ${group.name}`} facts={factsAboutGroup(group)} />
      </GroupShowcase>
    </main>
  );
}
