"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimalFace } from "@/components/art";
import { colorsOf, FanFavorite, FanLook } from "@/components/fan-look";
import { Link, useLang, useWords } from "@/components/lang";
import { Mascot } from "@/components/mascot";
import { Bubble, Button, ButtonLink, Icon } from "@/components/ui";
import type { FanFace, MyFan } from "@/lib/fan-rules";
import { everyone, memberId } from "@/lib/data";
import { fanPath } from "@/lib/fan-rules";
import { celebrate } from "@/lib/feel";
import { everyoneIn, groupsIn } from "@/lib/i18n/names";
import { useAccount, useSaved } from "@/lib/saved";
import { useMyFan } from "@/lib/use-my-fan";
import { CardForm } from "./card-form";

const never = () => () => {};
const canShareFiles = () => typeof navigator.canShare === "function" && navigator.canShare({ files: [new File([""], "a.png", { type: "image/png" })] });

/** The card as a picture, with the ways to give it to someone. */
function CardPicture({ fan }: { fan: NonNullable<MyFan["fan"]> }) {
  const lang = useLang();
  const t = useWords();
  const { follows, stickers } = useSaved();
  const gold = useAccount().me?.team === "contributor";
  const canvas = useRef<HTMLCanvasElement>(null);
  const animal = useRef<HTMLSpanElement>(null);
  const shareable = useSyncExternalStore(never, canShareFiles, () => false);
  const [note, setNote] = useState("");
  const [drawn, setDrawn] = useState(false);
  const link = () => `${window.location.origin}${fanPath(fan.code)}`;
  const followed = follows.join();

  useEffect(() => {
    let live = true;
    const paper = document.createElement("canvas"); // Drawn aside first, so an older drawing never lands on a newer one.
    const groups = groupsIn(lang).filter((g) => followed.split(",").includes(g.slug));
    const color = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name.slice(4, -1));
    const { ring, tint } = colorsOf(fan.color);
    const favorite = everyoneIn(lang)[everyone.findIndex(({ group, member }) => memberId(group, member) === fan.favorite)]?.member.name;
    import("@/lib/draw-card").then(({ drawCard }) => drawCard(paper, {
      nickname: fan.nickname, animal: animal.current!.querySelector("svg")!, groups: groups.map((g) => ({ name: g.name, color: color(g.ring) })),
      gold: gold && { word: t.roles.contributor[0], fill: color("var(--gold)"), edge: color("var(--gold-edge)") },
      ring: color(ring), tint: color(tint), says: fan.says === "none" ? "" : t.sayings[fan.says], favorite: favorite ? `${t.myFavorite}: ${favorite}` : "",
      words: { fan: t.cardFan, stickers: t.cardStickers(stickers.length), scan: t.cardScan, more: t.more }, link: link(),
    })).then(() => {
      if (!live || !canvas.current) return;
      canvas.current.width = paper.width;
      canvas.current.height = paper.height;
      canvas.current.getContext("2d")!.drawImage(paper, 0, 0);
      setDrawn(true);
    }).catch(() => live && setNote(t.didNotWork));
    return () => { live = false; };
  }, [fan.code, fan.nickname, fan.animal, fan.color, fan.wears, fan.says, fan.favorite, gold, followed, stickers.length, lang, t]);

  const file = async () => {
    const blob = await new Promise<Blob | null>((done) => canvas.current!.toBlob(done, "image/png"));
    if (!blob) throw new Error("No picture.");
    return new File([blob], "chouchou-fan-card.png", { type: "image/png" });
  };
  const run = (action: (button: Element) => Promise<void>) => async (e: React.MouseEvent) => {
    const button = e.currentTarget;
    setNote("");
    try {
      await action(button);
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) setNote(t.didNotWork); // Closing the share sheet is fine.
    }
  };
  const save = run(async (button) => {
    const url = URL.createObjectURL(await file());
    const a = document.createElement("a");
    a.href = url;
    a.download = "chouchou-fan-card.png";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    celebrate(button);
  });
  const share = run(async () => navigator.share({ files: [await file()], text: link() }));
  const copy = run(async (button) => { await navigator.clipboard.writeText(link()); setNote(t.linkCopied); celebrate(button); });

  return (
    <div className="fan-picture">
      <span ref={animal} hidden><AnimalFace animal={fan.animal} wears={fan.wears} size={48} /></span>
      <canvas style={{ "--edge": colorsOf(fan.color).ring } as React.CSSProperties} ref={canvas} width={1080} height={1680} role="img" aria-label={t.cardPicture(fan.nickname)} />
      <div className="row">
        {shareable && <Button look="pink" disabled={!drawn} onClick={share}>{t.shareCard}</Button>}
        <Button look={shareable ? "surface" : "pink"} disabled={!drawn} onClick={save}>{t.saveImage}</Button>
        <Button onClick={copy}>{t.copyLink}</Button>
      </div>
      <p role="status" className="account-problem">{note}</p>
    </div>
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

type Question = "share" | "new" | "delete";

export function MyCard() {
  const t = useWords();
  const { me } = useAccount();
  const { mine, failed, again, change, remove, friend } = useMyFan();
  const [editing, setEditing] = useState(false);
  const [asking, setAsking] = useState<Question>();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setProblem("");
    try {
      await action();
      setAsking(undefined);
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
    <Button key={action} look={look} disabled={busy} aria-label={t.withName(label, name)} onClick={(e) => { if (action === "add") celebrate(e.currentTarget); run(() => friend(code, action)); }}>{label}</Button>
  );
  const questions = {
    share: { title: t.shareSure, text: <>{t.shareShows}<ul>{t.shareList.map((x) => <li key={x}>{x}</li>)}</ul>{t.shareHides}</>, yes: t.shareYes, go: () => change({ shared: true }) },
    new: { title: t.newQr, text: t.newQrSure, yes: t.newQrYes, go: () => change({ newCode: true }) },
    delete: { title: t.deleteCard, text: t.deleteCardSure, yes: t.deleteYes, go: remove },
  };
  const question = asking && questions[asking];
  const visible = fan.shared && !fan.hidden;

  return (
    <div className="fan-page">
      <div className="account">
        <h1 className="title">{t.myFanCard}</h1>
        {visible ? <CardPicture fan={fan} /> : (
          <>
            <div className="fan-me"><FanLook {...fan} gold={me?.team === "contributor"} /><b>{fan.nickname}</b></div>
            <FanFavorite id={fan.favorite} />
            <p>{fan.hidden ? t.cardHidden : t.cardOff}</p>
            {!fan.hidden && asking !== "share" && <Button look="pink" onClick={() => setAsking("share")}>{t.shareCard}</Button>}
          </>
        )}
        <p role="alert" className="account-problem">{problem}</p>
        {question && (
          <Bubble className="account-delete">
            <div className="say-main">{question.title}</div>
            <div>{question.text}</div>
            <div className="row">
              <Button look={asking === "share" ? "pink" : "quiet"} disabled={busy} onClick={() => run(question.go)}>{question.yes}</Button>
              <Button look={asking === "share" ? "quiet" : "pink"} disabled={busy} onClick={() => setAsking(undefined)}>{t.cancel}</Button>
            </div>
          </Bubble>
        )}
        <div className="fan-settings">
          <button type="button" className="text-button" onClick={() => { setAsking(undefined); setEditing(true); }}>{t.makeItYours}</button>
          {fan.shared && <button type="button" className="text-button" onClick={() => setAsking("new")}>{t.newQr}</button>}
          {fan.shared && <button type="button" className="text-button" disabled={busy} onClick={() => run(() => change({ shared: false }))}>{t.stopSharing}</button>}
          <button type="button" className="text-button" onClick={() => setAsking("delete")}>{t.deleteCard}</button>
        </div>
      </div>
      <div className="fan-people">
        <Faces title={t.friendRequests} faces={asks} actions={(f, name) => [act(t.accept, name, f.code, "add", "pink"), act(t.decline, name, f.code, "remove"), act(t.block, name, f.code, "block")]} />
        <Faces title={`${t.friends} (${friends.length})`} faces={friends} actions={(f, name) => [act(t.unfriend, name, f.code, "remove"), act(t.block, name, f.code, "block")]}>
          {friends.length === 0 && <p className="muted">{t.noFriends}</p>}
          {friends.length > 0 && <p className="muted">{t.blockNote}</p>}
        </Faces>
        <Faces title={t.friendsWaiting} faces={sent} actions={(f, name) => act(t.takeBack, name, f.code, "remove")} />
        <Faces title={t.blockedFans} faces={blocked} actions={(f, name) => act(t.unblock, name, f.code, "unblock")} />
      </div>
    </div>
  );
}
