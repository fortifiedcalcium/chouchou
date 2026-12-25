import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AnimalFace } from "@/components/art";
import { CheerBox } from "@/components/cheer-box";
import { FactList } from "@/components/fact-list";
import { Link } from "@/components/lang";
import { Frame, Photo } from "@/components/photo";
import { pageMetadata } from "@/components/shell";
import { SwipeRow } from "@/components/swipe-row";
import { ButtonLink, Icon } from "@/components/ui";
import { everyone, findGroup, memberHref, memberId, memberSlot } from "@/lib/data";
import { factsAboutMember } from "@/lib/facts";
import type { Lang } from "@/lib/i18n/lang";
import { findGroupIn, valueIn } from "@/lib/i18n/names";
import { words } from "@/lib/i18n/words";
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
  const prev = members[(at + members.length - 1) % members.length];
  const next = members[(at + 1) % members.length];
  const more = factsAboutMember(lang, group, m);
  // Every other way the name is written: in English letters, in Hangul, in the member's own script.
  const written = [findGroup(group.slug)?.members[at].name, ...(more?.script.split(", ") ?? [])].filter((name) => name !== m.name).join(", ");
  const facts = [
    [t.birthName, m.birthName], [t.alsoWritten, written], [t.birthday, t.date(m.born)], [t.zodiac, m.zodiac],
    [t.bornIn, t.place(valueIn(lang, more?.city), m.country)], [t.nationality, valueIn(lang, more?.nationality)], [t.mbti, more?.mbti],
    [t.soloLabel, m.label], [t.soloRelease, m.solo],
  ].filter(([, v]) => v);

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
      <div className="member">
        <div className="member-photo lively">
          <Link href={memberHref(group, prev)} aria-label={t.previous(prev.name)} className="btn btn-surface round"><Icon name="left" /></Link>
          <Frame className="frame-member" shape="tall" tint={m.tint} animal={m.animal}>
            <Photo slot={memberSlot(group, m)} label={t.photoOf(m.name)} alt={m.name} large />
          </Frame>
          <Link href={memberHref(group, next)} aria-label={t.next(next.name)} className="btn btn-surface round"><Icon name="right" /></Link>
        </div>
        <div className="member-info">
          <h1 className="title">{m.name}</h1>
          <p className="member-position">{t.listed(m.positions)}</p>
          <dl>{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <div className="member-actions">
            <CollectButton id={memberId(group, m)} />
            <ButtonLink href={`/poll/${group.slug}`}><Icon name="poll" size={25} stroke={2.5} />{t.voteFor(m.name)}</ButtonLink>
          </div>
        </div>
      </div>
      <CheerBox id={memberId(group, m)} name={m.name} born={m.born} />
      <FactList title={t.moreAbout(m.name)} facts={more?.facts ?? []} source={more?.source} />
    </main>
  );
}
