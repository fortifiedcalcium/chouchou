import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AnimalFace } from "@/components/art";
import { CheerBox } from "@/components/cheer-box";
import { EditPage, Editable, MissingLink, MissingRow } from "@/components/edit-page";
import { FactList } from "@/components/fact-list";
import { Link } from "@/components/lang";
import { PageExtra } from "@/components/page-extra";
import { Frame, Photo } from "@/components/photo";
import { pageMetadata } from "@/components/shell";
import { SwipeRow } from "@/components/swipe-row";
import { ButtonLink, Icon } from "@/components/ui";
import { everyone, findGroup, memberHref, memberId, memberSlot } from "@/lib/data";
import { factsAboutMember } from "@/lib/facts";
import type { Lang } from "@/lib/i18n/lang";
import { findGroupIn, valueIn } from "@/lib/i18n/names";
import { words } from "@/lib/i18n/words";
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
  // Every other way the name is written: in English letters, in Hangul, in the member's own script.
  const written = [findGroup(group.slug)?.members[at].name, ...(more?.script.split(", ") ?? [])].filter((name) => name !== m.name).join(", ");
  // In the visitor's language, then in English for the owner when a contributor suggests a change.
  const en = words.en;
  const rows: [string, string | undefined, string][] = [
    [t.birthName, m.birthName, en.birthName], [t.alsoWritten, written, en.alsoWritten], [t.birthday, t.date(m.born), en.birthday], [t.zodiac, m.zodiac, en.zodiac],
    [t.bornIn, t.place(valueIn(lang, more?.city), m.country), en.bornIn], [t.nationality, valueIn(lang, more?.nationality), en.nationality], [t.mbti, more?.mbti, en.mbti],
    [t.soloLabel, m.label, en.soloLabel], [t.soloRelease, m.solo, en.soloRelease],
  ];
  const facts = rows.filter((row): row is [string, string, string] => Boolean(row[1]));
  const social = socialRows(memberId(group, m));
  // Contributors can fill in what is not here yet.
  const missing = [...(m.positions.length ? [] : [[t.positions, "", "Positions"] as const]), ...rows.filter((row) => !row[1])];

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
      <EditPage about={memberId(group, m)}>
      <div className="member">
        <div className="member-side">
          <div className="member-photo lively">
            <Frame className="frame-member" shape="tall" tint={m.tint} animal={m.animal}>
              <Photo slot={memberSlot(group, m)} label={t.photoOf(m.name)} alt={m.name} large />
            </Frame>
            <Editable label={t.photoOf(m.name)} en="Photo" slot={memberSlot(group, m)} />
          </div>
          <div className="socials">
            {social.map(({ site, icon, shown, link }) => (
              <div key={site}><Editable label={site} en={site} value={shown}><a href={link} className="social-link" aria-label={`${site}: ${shown}`}><Icon name={icon} size={22} stroke={2.4} /><span>{shown}</span></a></Editable></div>
            ))}
            {social.length === 0 && <MissingLink site="Instagram" icon="instagram" />}
          </div>
        </div>
        <div className="member-info">
          <h1 className="title">{m.name}</h1>
          <p className="member-position">{m.positions.length > 0 && <Editable label={t.positions} en="Positions" value={t.listed(m.positions)}>{t.listed(m.positions)}</Editable>}</p>
          <dl>{facts.map(([k, v, inEnglish]) => <div key={k}><dt>{k}</dt><dd><Editable label={k} en={inEnglish} value={v}>{v}</Editable></dd></div>)}{missing.map(([k, , inEnglish]) => <MissingRow key={k} label={k} en={inEnglish} />)}</dl>
          <div className="member-actions">
            <CollectButton id={memberId(group, m)} />
            <ButtonLink href={`/poll/${group.slug}`}><Icon name="poll" size={25} stroke={2.5} />{t.voteFor(m.name)}</ButtonLink>
          </div>
        </div>
      </div>
      <CheerBox id={memberId(group, m)} name={m.name} born={m.born} />
      <FactList title={t.moreAbout(m.name)} facts={more?.facts ?? []} source={more?.source} />
      <PageExtra about={memberId(group, m)} name={m.name} />
      </EditPage>
    </main>
  );
}
