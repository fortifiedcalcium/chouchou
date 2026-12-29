"use client";

import { useCallback, useRef, useState } from "react";
import { useAsk } from "@/components/ask-first";
import { AnimalFace } from "@/components/art";
import { colorsOf, FanFavorite, FanLook } from "@/components/fan-look";
import { Link, useLang, useWords } from "@/components/lang";
import { Mascot } from "@/components/mascot";
import { SharePicture } from "@/components/share-picture";
import { Button, ButtonLink, Icon } from "@/components/ui";
import type { FanFace, MyFan } from "@/lib/fan-rules";
import { everyone, memberId } from "@/lib/data";
import { fanPath } from "@/lib/fan-rules";
import { celebrate } from "@/lib/feel";
import { everyoneIn, groupsIn } from "@/lib/i18n/names";
import { useAccount, useSaved } from "@/lib/saved";
import { useMyFan } from "@/lib/use-my-fan";
import { CardForm } from "./card-form";

/** The card as a picture, with the ways to give it to someone. */
function CardPicture({ fan }: { fan: NonNullable<MyFan["fan"]> }) {
  const lang = useLang();
  const t = useWords();
  const { follows, stickers } = useSaved();
  const badge = useAccount().me?.badge;
  const animal = useRef<HTMLSpanElement>(null);
  const { code, nickname, says } = fan;
  const { ring, tint } = colorsOf(fan.color);
  const favorite = everyoneIn(lang)[everyone.findIndex(({ group, member }) => memberId(group, member) === fan.favorite)]?.member.name;
  const link = useCallback(() => `${window.location.origin}${fanPath(code)}`, [code]);
  const followed = follows.join();
  // What the animal is and wears is read from the page, so a change of it needs a new picture.
  const looks = `${fan.animal} ${fan.wears}`;

  const draw = useCallback(async (paper: HTMLCanvasElement) => {
    void looks;
    const groups = groupsIn(lang).filter((g) => followed.split(",").includes(g.slug));
    const color = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name.slice(4, -1));
    const { drawCard } = await import("@/lib/draw-card");
    await drawCard(paper, {
      nickname, animal: animal.current!.querySelector("svg")!, groups: groups.map((g) => ({ name: g.name, color: color(g.ring) })),
      badge: badge && { word: t.badgeOf(t.badges[badge]), fill: color(`var(--${badge})`), edge: color(`var(--${badge}-edge)`) },
      ring: color(ring), tint: color(tint), says: says === "none" ? "" : t.sayings[says], favorite: favorite ? `${t.myFavorite}: ${favorite}` : "",
      words: { fan: t.cardFan, stickers: t.cardStickers(stickers.length), scan: t.cardScan, more: t.more }, link: link(),
    });
  }, [nickname, says, ring, tint, favorite, looks, badge, followed, stickers.length, lang, t, link]);

  return (
    <>
      <span ref={animal} hidden><AnimalFace animal={fan.animal} wears={fan.wears} size={48} /></span>
      <SharePicture draw={draw} width={1080} height={1680} label={t.cardPicture(nickname)} file="chouchou-fan-card.png" link={link} copy edge={ring} />
    </>
  );
}

/** Fans in small rows. `actions` are the buttons for each. */
function Faces({ title, faces, children, actions }: { title: string; faces: FanFace[]; children?: React.ReactNode; actions: (face: FanFace, name: string) => React.ReactNode }) {
  const t = useWords();
  if (!faces.length && !children) return null;
  return (
    <section>
      <h2 className="subtitle">{title}</h2>
      {children}
      <ul className="fan-list">
        {faces.map((f) => {
          const name = f.nickname ?? t.aFan;
          return (
            <li key={f.code} className="lively">
              <AnimalFace animal={f.animal} wears={f.wears} size={36} />
              {f.shared ? <Link href={fanPath(f.code)}>{name}</Link> : <b>{name}</b>}
              <span className="fan-actions">{actions(f, name)}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}


export function MyCard() {
  const t = useWords();
  const { me } = useAccount();
  const { mine, failed, again, change, remove, friend } = useMyFan();
  const [editing, setEditing] = useState(false);
  const [ask, question] = useAsk();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setProblem("");
    try {
      await action();
    } catch {
      setProblem(t.didNotWork);
    }
    setBusy(false);
  }

  if (mine === null) {
    return (
      <div className="account">
        <Mascot size={150} />
        <h1 className="title">{t.fanCard}</h1>
        <p>{t.fanWhy}</p>
        <ButtonLink look="pink" href="/account">{me?.login ? t.signIn : t.account}<Icon name="right" /></ButtonLink>
      </div>
    );
  }
  if (!mine) return <div className="account" aria-busy={!failed}><Mascot size={150} mood={failed ? "sad" : "happy"} /><h1 className="title">{t.myFanCard}</h1>{failed && <><p>{t.loadFailed}</p><Button look="pink" onClick={again}>{t.tryAgain}</Button></>}</div>;

  const { fan, friends, asks, sent, blocked } = mine;
  if (!fan || editing) {
    return (
      <div className="account">
        <h1 className="title">{t.myFanCard}</h1>
        {!fan && <p>{t.fanWhy}</p>}
        <CardForm fan={fan} onSave={async (card) => { await change(card); setEditing(false); }} onCancel={fan ? () => setEditing(false) : undefined} />
      </div>
    );
  }

  const act = (label: string, name: string, code: string, action: Parameters<typeof friend>[1], look: "pink" | "quiet" = "quiet") => (
    <Button key={action} look={look} disabled={busy} aria-label={t.withName(label, name)} onClick={(e) => {
      const go = () => run(() => friend(code, action));
      if (label === t.unfriend) return ask({ title: t.unfriendSure(name), text: t.unfriendText, yes: label, go });
      if (action === "block") return ask({ title: t.blockSure(name), text: t.blockNote, yes: label, go });
      if (action === "add") celebrate(e.currentTarget);
      go();
    }}>{label}</Button>
  );
  const questions = {
    share: { title: t.shareSure, text: <>{t.shareShows}<ul>{t.shareList.map((x) => <li key={x}>{x}</li>)}</ul>{t.shareHides}</>, yes: t.shareYes, go: () => run(() => change({ shared: true })), kind: true },
    new: { title: t.newQr, text: t.newQrSure, yes: t.newQrYes, go: () => run(() => change({ newCode: true })) },
    delete: { title: t.deleteCard, text: t.deleteCardSure, yes: t.deleteCard, no: t.deleteNo, go: () => run(remove) },
  };
  const visible = fan.shared && !fan.hidden;

  return (
    <div className="fan-page">
      <div className="account">
        <h1 className="title">{t.myFanCard}</h1>
        {visible ? <CardPicture fan={fan} /> : (
          <>
            <div className="fan-me"><FanLook {...fan} badge={me?.badge} /><b>{fan.nickname}</b></div>
            <FanFavorite id={fan.favorite} />
            <p>{fan.hidden ? t.cardHidden : t.cardOff}</p>
            {!fan.hidden && <Button look="pink" disabled={busy} onClick={() => ask(questions.share)}>{t.shareCard}</Button>}
          </>
        )}
        <p role="alert" className="account-problem">{problem}</p>
        {question}
        <div className="fan-settings">
          <button type="button" className="text-button" onClick={() => setEditing(true)}>{t.makeItYours}</button>
          {fan.shared && <button type="button" className="text-button" disabled={busy} onClick={() => ask(questions.new)}>{t.newQr}</button>}
          {fan.shared && <button type="button" className="text-button" disabled={busy} onClick={() => run(() => change({ shared: false }))}>{t.stopSharing}</button>}
          <button type="button" className="text-button" disabled={busy} onClick={() => ask(questions.delete)}>{t.deleteCard}</button>
        </div>
      </div>
      <div className="fan-people">
        <Faces title={t.friendRequests} faces={asks} actions={(f, name) => [act(t.accept, name, f.code, "add", "pink"), act(t.decline, name, f.code, "remove"), act(t.block, name, f.code, "block")]} />
        <Faces title={`${t.friends} (${friends.length})`} faces={friends} actions={(f, name) => [act(t.unfriend, name, f.code, "remove"), act(t.block, name, f.code, "block")]}>
          {friends.length === 0 && <p className="muted">{t.noFriends}</p>}
        </Faces>
        <Faces title={t.friendsWaiting} faces={sent} actions={(f, name) => act(t.takeBack, name, f.code, "remove")} />
        <Faces title={t.blockedFans} faces={blocked} actions={(f, name) => act(t.unblock, name, f.code, "unblock")} />
      </div>
    </div>
  );
}
