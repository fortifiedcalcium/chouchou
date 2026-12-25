import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AnimalFace } from "@/components/art";
import { FactList } from "@/components/fact-list";
import { Frame, Photo } from "@/components/photo";
import { ButtonLink, Icon } from "@/components/ui";
import { everyone, findGroup, memberHref, memberId, memberSlot } from "@/lib/data";
import { fullDate } from "@/lib/dates";
import { factsAboutMember } from "@/lib/facts";
import { CollectButton } from "./collect-button";

type Props = { params: Promise<{ group: string; member: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => everyone.map(({ group, member }) => ({ group: group.slug, member: member.slug }));

async function find(params: Props["params"]) {
  const { group: groupSlug, member } = await params;
  const group = findGroup(groupSlug);
  const at = group?.members.findIndex((m) => m.slug === member) ?? -1;
  return group && at >= 0 ? { group, at } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await find(params);
  return { title: found?.group.members[found.at].name };
}

export default async function MemberPage({ params }: Props) {
  const found = await find(params);
  if (!found) notFound();
  const { group, at } = found;
  const { members } = group;
  const m = members[at];
  const prev = members[(at + members.length - 1) % members.length];
  const next = members[(at + 1) % members.length];
  const more = factsAboutMember(group, m);
  const facts = [
    ["Birth name", m.birthName], ["Also written", more?.script], ["Birthday", fullDate(m.born)], ["Zodiac sign", m.zodiac],
    ["Born in", more?.city ? `${more.city}, ${m.country}` : m.country], ["Nationality", more?.nationality], ["Personality type", more?.mbti],
    ["Solo label", m.label], ["Solo release", m.solo],
  ].filter(([, v]) => v);

  return (
    <main>
      <div className="member-head">
        <ButtonLink href={`/groups/${group.slug}`}><Icon name="left" />{group.name}</ButtonLink>
        <nav aria-label="Choose a member" className="member-tabs">
          {members.map((x) => (
            <Link key={x.slug} href={memberHref(group, x)} aria-current={x === m ? "page" : undefined} className={`btn lively ${x === m ? "btn-pink" : "btn-surface"}`}>
              <AnimalFace animal={x.animal} size={32} feeling={x === m ? "happy" : undefined} />{x.name}
            </Link>
          ))}
        </nav>
      </div>
      <div className="member">
        <div className="member-photo lively">
          <Link href={memberHref(group, prev)} aria-label={`Previous: ${prev.name}`} className="btn btn-surface round"><Icon name="left" /></Link>
          <Frame className="frame-member" shape="tall" tint={m.tint} animal={m.animal}>
            <Photo slot={memberSlot(group, m)} label={`Photo of ${m.name}`} alt={m.name} large />
          </Frame>
          <Link href={memberHref(group, next)} aria-label={`Next: ${next.name}`} className="btn btn-surface round"><Icon name="right" /></Link>
        </div>
        <div className="member-info">
          <h1 className="title">{m.name}</h1>
          <p className="member-position">{m.positions.join(", ")}</p>
          <dl>{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <div className="member-actions">
            <CollectButton id={memberId(group, m)} />
            <ButtonLink href={`/poll/${group.slug}`}><Icon name="poll" size={25} stroke={2.5} />Vote for {m.name}</ButtonLink>
          </div>
        </div>
      </div>
      <FactList title={`More about ${m.name}`} facts={more?.facts ?? []} source={more?.source} />
    </main>
  );
}
