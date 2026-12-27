import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AnimalFace } from "@/components/art";
import { CheerBox } from "@/components/cheer-box";
import { DetailRows, EditedText, Socials } from "@/components/edited";
import { EditButton } from "@/components/edit-page";
import { FactList } from "@/components/fact-list";
import { Labels } from "@/components/labels";
import { Link } from "@/components/lang";
import { PageExtra } from "@/components/page-extra";
import { Frame, Photo } from "@/components/photo";
import { pageMetadata } from "@/components/shell";
import { SwipeRow } from "@/components/swipe-row";
import { Thanks } from "@/components/thanks";
import { ButtonLink, Icon } from "@/components/ui";
import { everyone, memberHref, memberId, memberSlot } from "@/lib/data";
import { factsAboutMember } from "@/lib/facts";
import type { Lang } from "@/lib/i18n/lang";
import { findGroupIn } from "@/lib/i18n/names";
import { words } from "@/lib/i18n/words";
import { memberRows } from "@/lib/page-details";
import { memberLabels } from "@/lib/seo";
import { socialRows } from "@/lib/social";
import { CollectButton } from "./collect-button";

type Props = { params: Promise<{ lang: string; group: string; member: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => everyone.map(({ group, member }) => ({ group: group.slug, member: member.slug }));

async function find(params: Props["params"]) {
  const { lang: l, group: groupSlug, member } = await params;
  const lang = l as Lang;
  const group = findGroupIn(lang, groupSlug);
  const at = group?.members.findIndex((m) => m.slug === member) ?? -1;
  return group && at >= 0 ? { lang, group, at } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await find(params);
  if (!found) return {};
  const { lang, group, at } = found;
  const member = group.members[at];
  const t = words[lang];
  const about = [t.listed(member.positions), member.born && `${t.birthday}: ${t.date(member.born)}`, factsAboutMember(lang, group, member)?.facts[0]?.replace(/[.。]$/, "")];
  return pageMetadata(lang, memberHref(group, member), t.seo.member(`${member.name} (${group.name})`, !!member.born), about.filter(Boolean).join(" · "));
}

export default async function MemberPage({ params }: Props) {
  const found = await find(params);
  if (!found) notFound();
  const { lang, group, at } = found;
  const t = words[lang];
  const { members } = group;
  const m = members[at];
  const more = factsAboutMember(lang, group, m);
  const about = memberId(group, m);
  const social = socialRows(about);

  return (
    <main>
      <Labels of={memberLabels(lang, t, group, m)} />
      <div className="member-head">
        <ButtonLink href={`/groups/${group.slug}`}><Icon name="left" />{group.name}</ButtonLink>
        <SwipeRow label={t.chooseMember} className="member-tabs" current={m.slug}>
          {members.map((x) => (
            <Link key={x.slug} href={memberHref(group, x)} aria-current={x === m ? "page" : undefined} className={`btn lively ${x === m ? "btn-pink" : "btn-surface"}`}>
              <AnimalFace animal={x.animal} size={32} feeling={x === m ? "happy" : undefined} />{x.name}
            </Link>
          ))}
        </SwipeRow>
      </div>
      <EditButton about={about} />
      <div className="member">
        <div className="member-side">
          <div className="member-photo lively">
            <Frame className="frame-member" shape="tall" tint={m.tint} animal={m.animal}>
              <Photo slot={memberSlot(group, m)} label={t.photoOf(m.name)} alt={`${m.name} (${group.name})`} large />
            </Frame>
          </div>
          <Socials about={about} rows={social} />
        </div>
        <div className="member-info">
          <h1 className="title">{m.name}</h1>
          <p className="member-position"><EditedText about={about} en="Positions" value={t.listed(m.positions)} /></p>
          <DetailRows about={about} rows={memberRows(lang, t, group, m)} />
          <div className="member-actions">
            <CollectButton id={about} />
            <ButtonLink href={`/poll/${group.slug}`}><Icon name="poll" size={25} stroke={2.5} />{t.voteFor(m.name)}</ButtonLink>
          </div>
        </div>
      </div>
      <CheerBox id={about} name={m.name} born={m.born} />
      <FactList title={t.moreAbout(m.name)} facts={more?.facts ?? []} about={about} />
      <PageExtra about={about} name={m.name} />
      <Thanks about={about} />
    </main>
  );
}
