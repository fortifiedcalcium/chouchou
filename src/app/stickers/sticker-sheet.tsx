"use client";

import { AnimalFace, Mascot } from "@/components/art";
import { Frame, Photo } from "@/components/photo";
import { Bar, Bubble, Button, ButtonLink, Icon } from "@/components/ui";
import { groups, isFull, memberId, memberSlot, sampleGroup } from "@/lib/data";
import { toggle, useSaved } from "@/lib/saved";

const shapes = ["circle", "square", "egg", "dome"] as const;
const words = ["", "One", "Two", "Three", "Four"];

export function StickerSheet() {
  const { stickers, follows } = useSaved();
  const { members } = sampleGroup.profile;
  const count = members.filter((m) => stickers.includes(memberId(sampleGroup, m))).length;
  const left = members.length - count;
  const waiting = groups.find((g) => !isFull(g) && follows.includes(g.slug));

  return (
    <>
      <div className="say">
        <Mascot size={140} mood={count === 0 ? "calm" : "happy"} />
        <div aria-live="polite">
          <Bubble>
            <div className="say-main">{count === 0 ? "Your sheet is empty." : count === 1 ? "You have 1 sticker." : `You have ${count} stickers.`}</div>
            <div className="say-sub">{left === 0 ? `${sampleGroup.name} is complete!` : `${words[left] ?? left} more to finish ${sampleGroup.name}!`}</div>
          </Bubble>
        </div>
      </div>
      <section className="sheet">
        <div className="sheet-head">
          <h1>{sampleGroup.name} sheet</h1>
          <b>{count} of {members.length}</b>
        </div>
        <Bar percent={(count / members.length) * 100} />
        <div className="sheet-grid">
          {members.map((m, i) => {
            const id = memberId(sampleGroup, m);
            const has = stickers.includes(id);
            const shape = shapes[i % 4];
            return (
              <div key={id} className="sticker">
                {has ? (
                  <Frame className="frame-sheet" shape={shape} tint={m.tint} animal={m.animal}>
                    <Photo slot={memberSlot(sampleGroup, m)} label="Photo" alt={m.name} />
                  </Frame>
                ) : (
                  <div className={`sticker-gap shape-${shape}`}><AnimalFace animal={m.animal} size={95} /></div>
                )}
                <b>{m.name}</b>
                <Button look={has ? "outline" : "pink"} aria-label={`${has ? "Remove" : "Collect"} ${m.name}`} onClick={() => toggle("stickers", id)}>{has ? "Remove" : "Collect"}</Button>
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
          <ButtonLink look="pink" href="/groups">Pick a group<Icon name="right" /></ButtonLink>
        </section>
      )}
    </>
  );
}
