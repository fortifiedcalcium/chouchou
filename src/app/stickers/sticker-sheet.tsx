"use client";

import { useState } from "react";
import { AnimalFace } from "@/components/art";
import { Mascot } from "@/components/mascot";
import { Frame, Photo } from "@/components/photo";
import { GroupTabs } from "@/components/group-tabs";
import { Bar, Bubble, Button, ButtonLink, Icon } from "@/components/ui";
import { groups, memberId, memberSlot, type Group } from "@/lib/data";
import { celebrate, feel } from "@/lib/feel";
import { toggle, useSaved } from "@/lib/saved";

const shapes = ["circle", "square", "egg", "dome"] as const;
const words = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];

/** One group's sheet. Without a group it shows the one you added to last. */
export function StickerSheet({ group: chosen }: { group?: Group }) {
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
            <div className="say-main">{count === 0 ? "Your sheet is empty." : count === 1 ? "You have 1 sticker." : `You have ${count} stickers.`}</div>
            <div className="say-sub">{left === 0 ? `${group.name} is complete!` : `${words[left] ?? left} more to finish ${group.name}!`}</div>
          </Bubble>
        </div>
      </div>
      <section className="sheet">
        <div className="sheet-head">
          <h1>{group.name} sheet</h1>
          <b>{count} of {members.length}</b>
        </div>
        <Bar percent={(count / members.length) * 100} />
        <div className="sheet-grid">
          {members.map((m, i) => {
            const id = memberId(group, m);
            const has = stickers.includes(id);
            const shape = shapes[i % 4];
            return (
              <div key={id} className="sticker lively">
                {has ? (
                  <Frame className={id === fresh ? "frame-sheet is-landing" : "frame-sheet"} shape={shape} tint={m.tint} animal={m.animal} feeling="happy">
                    <Photo slot={memberSlot(group, m)} label="Photo" alt={m.name} />
                  </Frame>
                ) : (
                  <div className={`sticker-gap shape-${shape}`}><AnimalFace animal={m.animal} size={95} feeling="asleep" /></div>
                )}
                <b>{m.name}</b>
                <Button look={has ? "outline" : "pink"} aria-label={`${has ? "Remove" : "Collect"} ${m.name}`} onClick={(e) => { if (has) feel("sad"); else celebrate(e.currentTarget, left === 1); setFresh(id); toggle("stickers", id); }}>{has ? "Remove" : "Collect"}</Button>
              </div>
            );
          })}
        </div>
      </section>
      {waiting && (
        <section className="sheet-empty">
          <Mascot size={120} mood="sleepy" />
          <div>
            <h2>Your {waiting.name} sheet is empty</h2>
            <p>Collect your first member to wake me up.</p>
          </div>
          <ButtonLink look="pink" href={`/groups/${waiting.slug}`}>See {waiting.name}<Icon name="right" /></ButtonLink>
        </section>
      )}
    </>
  );
}
