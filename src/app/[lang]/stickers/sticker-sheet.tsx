"use client";

import { useRef, useState } from "react";
import { useLang, useWords } from "@/components/lang";
import { Mascot } from "@/components/mascot";
import { GroupTabs } from "@/components/group-tabs";
import { Bar, Bubble, ButtonLink, Icon } from "@/components/ui";
import { memberId, type Group } from "@/lib/data";
import { groupsIn } from "@/lib/i18n/names";
import { SwipeRow } from "@/components/swipe-row";
import { celebrate, feel } from "@/lib/feel";
import { toggle, useSaved } from "@/lib/saved";
import { Place, Waiting } from "./sticker";

// Three in a row for 5, 6 or 9 members and four for 4, 7 or 8, five for 13, so nobody ends up alone on the last line.
const shapes = ["circle", "square", "egg", "dome"] as const;

/** One group's sheet. Without a group it shows the one you added to last. */
export function StickerSheet({ group: chosen }: { group?: Group }) {
  const t = useWords();
  const groups = groupsIn(useLang());
  const { stickers, follows } = useSaved();
  const group = chosen ?? groups.find((g) => stickers.at(-1)?.startsWith(`${g.slug}/`)) ?? groups[0];
  const { members } = group;
  const count = members.filter((m) => stickers.includes(memberId(group, m))).length;
  const left = members.length - count;
  const waiting = groups.find((g) => g.slug !== group.slug && follows.includes(g.slug) && !stickers.some((id) => id.startsWith(`${g.slug}/`)));

  const [away, setAway] = useState<string[]>([]); // Collected, but still in the air.
  const [fresh, setFresh] = useState<string[]>([]);
  const peelers = useRef(new Map<string, () => void>());
  const without = (id: string) => (list: string[]) => list.filter((x) => x !== id);
  const all = members.map((member, i) => { const id = memberId(group, member); return { id, group, member, shape: shapes[i % 4], has: stickers.includes(id) }; });
  const waitingHere = all.filter((s) => !s.has || away.includes(s.id));
  function landed(id: string) {
    setAway(without(id));
    setFresh((list) => [...list, id]);
    const place = document.getElementById(`place-${id}`);
    if (place) celebrate(place, left === 0);
  }

  return (
    <>
      <GroupTabs page="stickers" current={group} />
      <div className="say">
        <Mascot size={140} mood={count === 0 ? "calm" : "happy"} />
        <div aria-live="polite">
          <Bubble>
            <div className="say-main">{count === 0 ? t.sheetIsEmpty : t.haveStickers(count)}</div>
            <div className="say-sub">{count === 0 ? t.peelHint : left === 0 ? t.complete(group.name) : t.moreToFinish(left, group.name)}</div>
          </Bubble>
        </div>
      </div>
      <div className="sticker-desk">
        <section className="sheet">
          <div className="sheet-head">
            <h1>{t.groupSheet(group.name)}</h1>
            <b>{t.countOf(count, members.length)}</b>
          </div>
          <Bar percent={(count / members.length) * 100} />
          <div className={members.length > 9 ? "sheet-grid is-many" : "sheet-grid"} style={{ "--cols": members.length === 13 ? 5 : members.length > 3 && (members.length % 4 === 0 || members.length % 4 === 3) ? 4 : 3 } as React.CSSProperties}>
            {all.map((s) => (
              <Place key={s.id} {...s} on={s.has && !away.includes(s.id)} fresh={fresh.includes(s.id)} onPress={() => {
                if (away.includes(s.id)) return;
                if (!s.has) return peelers.current.get(s.id)?.();
                feel("sad");
                setFresh(without(s.id));
                toggle("stickers", s.id);
              }} />
            ))}
          </div>
        </section>
        {/* The stickers still on their backing paper, always within reach. The Collect buttons do the same, so readers skip it. */}
        {waitingHere.length > 0 && (
          <div className="backing" aria-hidden="true">
            <SwipeRow className="backing-row">
              {waitingHere.map(({ has, ...s }, i) => (
                <Waiting key={s.id} {...s} hint={i === 0 && count === 0} away={has} peelers={peelers} onLeave={() => { setAway((list) => [...list, s.id]); toggle("stickers", s.id); }} onLand={() => landed(s.id)} />
              ))}
            </SwipeRow>
          </div>
        )}
      </div>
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
