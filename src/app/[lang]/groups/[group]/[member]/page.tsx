import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AnimalFace } from "@/components/art";
import { CheerBox } from "@/components/cheer-box";
import { EditButton } from "@/components/edit-page";
import { FactList } from "@/components/fact-list";
import { Link } from "@/components/lang";
import { PageExtra } from "@/components/page-extra";
import { Frame, Photo } from "@/components/photo";
import { pageMetadata } from "@/components/shell";
import { SwipeRow } from "@/components/swipe-row";
import { ButtonLink, Icon } from "@/components/ui";
import { everyone, memberHref, memberId, memberSlot } from "@/lib/data";
import { factsAboutMember } from "@/lib/facts";
import type { Lang } from "@/lib/i18n/lang";
import { findGroupIn } from "@/lib/i18n/names";
import { words } from "@/lib/i18n/words";
import { memberRows } from "@/lib/page-details";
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
  return pageMetadata(lang, memberHref(group, member), `${member.name} (${group.name})`, `${words[lang].birthday}: ${words[lang].date(member.born)}. ${words[lang].tagline}`);
}

export default async function MemberPage({ params }: Props) {
  const found = await find(params);
  if (!found) notFound();
  const { lang, group, at } = found;
  const t = words[lang];
  const { members } = group;
  const m = members[at];
  const more = factsAboutMember(lang, group, m);
  const facts = memberRows(lang, t, group, m).filter(({ value }) => value);
  const social = socialRows(memberId(group, m));

  return (
    <main>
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
      <EditButton about={memberId(group, m)} />
      <div className="member">
        <div className="member-side">
          <div className="member-photo lively">
            <Frame className="frame-member" shape="tall" tint={m.tint} animal={m.animal}>
              <Photo slot={memberSlot(group, m)} label={t.photoOf(m.name)} alt={m.name} large />
            </Frame>
          </div>
          <div className="socials">
            {social.map(({ site, icon, shown, link }) => (
              <div key={site}><a href={link} className="social-link" aria-label={`${site}: ${shown}`}><Icon name={icon} size={22} stroke={2.4} /><span>{shown}</span></a></div>
            ))}
          </div>
        </div>
        <div className="member-info">
          <h1 className="title">{m.name}</h1>
          <p className="member-position">{t.listed(m.positions)}</p>
          <dl>{facts.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
          <div className="member-actions">
            <CollectButton id={memberId(group, m)} />
            <ButtonLink href={`/poll/${group.slug}`}><Icon name="poll" size={25} stroke={2.5} />{t.voteFor(m.name)}</ButtonLink>
          </div>
        </div>
      </div>
      <CheerBox id={memberId(group, m)} name={m.name} born={m.born} />
      <FactList title={t.moreAbout(m.name)} facts={more?.facts ?? []} source={more?.source} />
      <PageExtra about={memberId(group, m)} name={m.name} />
    </main>
  );
}
