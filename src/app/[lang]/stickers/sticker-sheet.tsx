"use client";

import { useLang, useWords } from "@/components/lang";
import { Mascot } from "@/components/mascot";
import { GroupTabs } from "@/components/group-tabs";
import { Bar, Bubble, ButtonLink, Icon } from "@/components/ui";
import { memberId, type Group } from "@/lib/data";
import { groupsIn } from "@/lib/i18n/names";
import { toggle, useSaved } from "@/lib/saved";
import { Sticker } from "./sticker";

// Three in a row for 5, 6 or 9 members and four for 4, 7 or 8, so nobody ends up alone on the last line.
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
            return <Sticker key={id} group={group} member={m} shape={shapes[i % 4]} has={has} last={left === 1} hint={i === 0 && count === 0} onToggle={() => toggle("stickers", id)} />;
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
