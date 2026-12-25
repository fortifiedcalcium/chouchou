import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Mascot } from "@/components/art";
import { GroupShowcase } from "@/components/group-showcase";
import { ButtonLink, Icon } from "@/components/ui";
import { findGroup, groups, isFull } from "@/lib/data";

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
      {isFull(group) ? (
        <GroupShowcase group={group} heading="h1" />
      ) : (
        <div className="empty">
          <Mascot size={160} mood="sleepy" />
          <h1 className="group-title">{group.name}</h1>
          <p>{group.name} is not filled in yet. BLACKPINK is the sample group.</p>
          <ButtonLink look="pink" href="/groups/blackpink">See BLACKPINK</ButtonLink>
        </div>
      )}
    </main>
  );
}
