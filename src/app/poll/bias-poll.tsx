"use client";

import { AnimalFace, Mascot } from "@/components/art";
import { Bar, Bubble, Button, ButtonLink, StarButton } from "@/components/ui";
import { memberHref, memberId, sampleGroup } from "@/lib/data";
import { setVote, useSaved } from "@/lib/saved";

// Until login exists the only vote this page knows about is your own.
export function BiasPoll() {
  const { vote } = useSaved();
  const { members } = sampleGroup.profile;
  const picked = members.find((m) => memberId(sampleGroup, m) === vote);

  return (
    <>
      <h1 className="title poll-title">Who is your {sampleGroup.name} bias?</h1>
      <div className="say say-center">
        <Mascot size={140} />
        <div aria-live="polite">
          <Bubble>
            <div className="say-main">{picked ? `${picked.name} got your star!` : "No votes yet. You can be first!"}</div>
            <div className="say-sub">{picked ? "Changed your mind? Vote for someone else." : "Pick one member, then change it anytime."}</div>
          </Bubble>
        </div>
      </div>
      <div className="poll">
        {members.map((m) => {
          const on = m === picked;
          return (
            <div key={m.slug} className={on ? "poll-row is-picked" : "poll-row"}>
              <AnimalFace animal={m.animal} size={76} />
              <div className="poll-bar">
                <div><b>{m.name}</b><span>{on ? "1 vote" : "0 votes"}</span></div>
                <Bar percent={on ? 100 : 0} />
              </div>
              <StarButton on={on} yes="Voted" no="Vote" name={on ? m.name : `for ${m.name}`} offLook="pink" onClick={() => setVote(memberId(sampleGroup, m))} />
            </div>
          );
        })}
      </div>
      <div className="row poll-links">
        <ButtonLink href={memberHref(sampleGroup, members[0])}>See profiles<span className="desktop-only"> first</span></ButtonLink>
        {picked && <Button onClick={() => setVote(null)}>Remove my vote</Button>}
      </div>
    </>
  );
}
