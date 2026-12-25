"use client";

import { useState } from "react";
import { AnimalFace } from "@/components/art";
import { useLang, useWords } from "@/components/lang";
import { Mascot } from "@/components/mascot";
import { Frame, Photo } from "@/components/photo";
import { GroupTabs } from "@/components/group-tabs";
import { Bar, Bubble, Button, ButtonLink, Icon } from "@/components/ui";
import { memberId, memberSlot, type Group } from "@/lib/data";
import { celebrate, feel } from "@/lib/feel";
import { groupsIn } from "@/lib/i18n/names";
import { toggle, useSaved } from "@/lib/saved";

// Three in a row for 5, 6 or 9 members and four for 4, 7 or 8, so nobody ends up alone on the last line.
const shapes = ["circle", "square", "egg", "dome"] as const;

/** One group's sheet. Without a group it shows the one you added to last. */
export function StickerSheet({ group: chosen }: { group?: Group }) {
  const t = useWords();
  const groups = groupsIn(useLang());
  const { stickers, follows } = useSaved();
  const [fresh, setFresh] = useState<string>(); // The sticker just collected here. It lands on the sheet.
  const group = chosen ?? groups.find((g) => stickers.at(-1)?.startsWith(`${g.slug}/`)) ?? groups[0];
  const { members } = group;
  const count = members.filter((m) => stickers.includes(memberId(group, m))).length;
  const left = members.length - count;
  const waiting = groups.find((g) => g.slug !== group.slug && follows.includes(g.slug) && !stickers.some((id) => id.startsWith(`${g.slug}/`)));

  return (
    <>
      <GroupTabs page="stickers" current={group} />
      <div className="say">
        <Mascot size={140} mood={count === 0 ? "calm" : "happy"} />
        <div aria-live="polite">
          <Bubble>
            <div className="say-main">{count === 0 ? t.sheetIsEmpty : t.haveStickers(count)}</div>
            <div className="say-sub">{left === 0 ? t.complete(group.name) : t.moreToFinish(left, group.name)}</div>
          </Bubble>
        </div>
      </div>
      <section className="sheet">
        <div className="sheet-head">
          <h1>{t.groupSheet(group.name)}</h1>
          <b>{t.countOf(count, members.length)}</b>
        </div>
        <Bar percent={(count / members.length) * 100} />
        <div className="sheet-grid" style={{ "--cols": members.length % 4 === 0 || members.length % 4 === 3 ? 4 : 3 } as React.CSSProperties}>
          {members.map((m, i) => {
            const id = memberId(group, m);
            const has = stickers.includes(id);
            const shape = shapes[i % 4];
            return (
              <div key={id} className="sticker lively">
                {has ? (
                  <Frame className={id === fresh ? "frame-sheet is-landing" : "frame-sheet"} shape={shape} tint={m.tint} animal={m.animal} feeling="happy">
                    <Photo slot={memberSlot(group, m)} label={t.photo} alt={m.name} />
                  </Frame>
                ) : (
                  <div className={`sticker-gap shape-${shape}`}><AnimalFace animal={m.animal} size={95} feeling="asleep" /></div>
                )}
                <b>{m.name}</b>
                <Button look={has ? "outline" : "pink"} aria-label={t.withName(has ? t.remove : t.collect, m.name)} onClick={(e) => { if (has) feel("sad"); else celebrate(e.currentTarget, left === 1); setFresh(id); toggle("stickers", id); }}>{has ? t.remove : t.collect}</Button>
              </div>
            );
          })}
        </div>
      </section>
      {waiting && (
        <section className="sheet-empty">
          <Mascot size={120} mood="sleepy" />
          <div>
            <h2>{t.groupSheetEmpty(waiting.name)}</h2>
            <p>{t.wakeMe}</p>
          </div>
          <ButtonLink look="pink" href={`/groups/${waiting.slug}`}>{t.see(waiting.name)}<Icon name="right" /></ButtonLink>
        </section>
      )}
    </>
  );
}
