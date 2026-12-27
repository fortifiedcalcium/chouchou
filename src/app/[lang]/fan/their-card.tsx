"use client";

import { useEffect, useState } from "react";
import { AnimalFace } from "@/components/art";
import { FanFavorite, FanLook } from "@/components/fan-look";
import { Link, useLang, useWords } from "@/components/lang";
import { Mascot } from "@/components/mascot";
import { Photo } from "@/components/photo";
import { Bubble, Button, ButtonLink, Icon } from "@/components/ui";
import { memberHref, memberId, memberSlot } from "@/lib/data";
import { fanPath, type FanCard, type FriendAction } from "@/lib/fan-rules";
import { celebrate } from "@/lib/feel";
import { inLang } from "@/lib/i18n/lang";
import { groupsIn } from "@/lib/i18n/names";
import { signIn, useAccount } from "@/lib/saved";
import { useMyFan } from "@/lib/use-my-fan";
import { during, patience, useWait } from "@/lib/waiting";
import { CardForm } from "./card-form";

/** What someone sees after scanning a card. */
export function TheirCard({ code }: { code: string }) {
  const lang = useLang();
  const t = useWords();
  const { me } = useAccount();
  const { mine, change, friend } = useMyFan();
  const [card, setCard] = useState<FanCard | "missing" | "failed">();
  const [making, setMaking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [turn, setTurn] = useState(0); // Goes up to look again.

  useEffect(() => {
    let live = true;
    fetch(`/api/fan/${encodeURIComponent(code)}`, { signal: patience() })
      .then(async (r) => (r.ok ? ((await r.json()) as FanCard) : r.status === 404 ? "missing" : "failed"))
      .catch(() => "failed" as const)
      .then((c) => live && setCard(c));
    return () => { live = false; };
  }, [code, turn]);

  const again = () => { setCard(undefined); setTurn((n) => n + 1); };
  useWait(!card ? "loading" : card === "failed" ? "failed" : "done", again);

  if (!card) return <div className="account" aria-busy="true"><Mascot size={150} /><h1 className="title">{t.fanCard}</h1></div>;
  if (typeof card === "string") {
    return (
      <div className="account">
        <Mascot size={150} mood="sad" />
        <h1 className="title">{card === "missing" ? t.noCard : t.loadFailed}</h1>
        <p>{card === "missing" ? t.noCardHint : t.loadFailedHint}</p>
        {card === "missing" ? <ButtonLink look="pink" href="/groups">{t.lookAround}<Icon name="right" /></ButtonLink> : <Button look="pink" onClick={again}>{t.tryAgain}</Button>}
      </div>
    );
  }

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setProblem("");
    try {
      await action();
      setTurn((n) => n + 1);
    } catch {
      setProblem(t.didNotWork);
    }
    setBusy(false);
  }
  const act = (action: FriendAction) => run(() => friend(code, action));

  const { nickname, favorite, follows, stickers, relation } = card;
  const groups = groupsIn(lang);
  const sheets = groups.map((group) => ({ group, has: group.members.filter((m) => stickers.includes(memberId(group, m))) })).filter(({ has }) => has.length > 0);
  const add = <Button look="pink" disabled={busy || !mine} onClick={(e) => { if (!mine?.fan) return setMaking(true); celebrate(e.currentTarget); act("add"); }}>{relation === "asked" ? t.accept : t.addFriend}</Button>;

  return (
    <div className="fan-page">
      <div className="account">
        <FanLook {...card} />
        <h1 className="title">{nickname}</h1>
        <p className="muted">{t.cardFan}</p>
        <FanFavorite id={favorite} />
        {relation === "asked" && <p>{t.wantsFriend(nickname)}</p>}
        {relation === "me" ? (
          <><p>{t.itsYou}</p><ButtonLink look="pink" href="/fan">{t.myFanCard}<Icon name="right" /></ButtonLink></>
        ) : me && !me.user ? (
          me.login && <><p>{t.signInToAdd}</p><Button look="pink" disabled={busy} onClick={() => run(() => during(signIn(inLang(lang, fanPath(code)))))}>{t.signInGoogle}</Button></>
        ) : relation === "friends" ? (
          <p className="fan-status">{t.areFriends}</p>
        ) : relation === "sent" ? (
          <><p className="fan-status">{t.asked}</p><Button disabled={busy} onClick={() => act("remove")}>{t.takeBack}</Button></>
        ) : making ? (
          <><Bubble className="account-delete">{t.cardFirst}</Bubble><CardForm onSave={async (own) => { await change(own); setMaking(false); }} onCancel={() => setMaking(false)} /></>
        ) : (
          <div className="row">
            {add}
            {relation === "asked" && <Button disabled={busy} onClick={() => act("remove")}>{t.decline}</Button>}
          </div>
        )}
        <p role="alert" className="account-problem">{problem}</p>
        {relation !== "me" && <Link href={`/contact?fan=${code}`} className="text-button">{t.contactReport}</Link>}
      </div>
      <div className="fan-people">
        {follows.length > 0 && (
          <section>
            <h2 className="subtitle">{t.follows}</h2>
            <div className="row fan-follows">
              {groups.filter((g) => follows.includes(g.slug)).map((g) => <ButtonLink key={g.slug} href={`/groups/${g.slug}`}><span className="fan-dot" style={{ background: g.ring }} />{g.name}</ButtonLink>)}
            </div>
          </section>
        )}
        <section>
          <h2 className="subtitle">{t.stickers} ({stickers.length})</h2>
          {sheets.length === 0 && <p className="muted">{t.noStickersYet}</p>}
          <ul className="fan-sheets">
            {sheets.map(({ group, has }) => (
              <li key={group.slug}>
                <div><b>{group.name}</b> <span className="muted">{t.countOf(has.length, group.members.length)}</span></div>
                <div className="fan-stickers">
                  {has.map((m) => (
                    <Link key={m.slug} href={memberHref(group, m)} aria-label={m.name} title={m.name} className="fan-sticker lively" style={{ "--tint": m.tint, "--ring": group.ring } as React.CSSProperties}>
                      <Photo slot={memberSlot(group, m)} label={<AnimalFace animal={m.animal} size={34} />} alt="" />
                    </Link>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
