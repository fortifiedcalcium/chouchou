"use client";

import { useEffect, useState } from "react";
import { AnimalFace, Mascot } from "@/components/art";
import { Bar, Bubble, Button, ButtonLink, StarButton } from "@/components/ui";
import { memberHref, memberId, sampleGroup } from "@/lib/data";
import { setVote, useAccount } from "@/lib/saved";

type Counts = { votes: Record<string, number>; mine: string | null };
const plural = (n: number) => `${n} ${n === 1 ? "vote" : "votes"}`;

export function BiasPoll() {
  const { saved, me, countedVote } = useAccount();
  const { members } = sampleGroup.profile;
  const { vote } = saved;
  const picked = members.find((m) => memberId(sampleGroup, m) === vote);
  const signedIn = Boolean(me?.user);
  const known = me !== null;

  // Count again each time the server confirms our vote.
  const [counts, setCounts] = useState<Counts>({ votes: {}, mine: null });
  useEffect(() => {
    if (!known) return;
    let live = true;
    fetch("/api/votes")
      .then((r) => (r.ok ? r.json() : {}))
      .then((votes) => live && setCounts({ votes, mine: countedVote }))
      .catch(() => {});
    return () => { live = false; };
  }, [known, countedVote]);

  // Everyone else's votes, plus ours. A vote counts only when it belongs to an account.
  const votesFor = (id: string) => (counts.votes[id] ?? 0) - (counts.mine === id ? 1 : 0) + (signedIn && vote === id ? 1 : 0);
  const total = members.reduce((sum, m) => sum + votesFor(memberId(sampleGroup, m)), 0);

  const say = picked ? `${picked.name} got your star!` : total ? "Who gets your star?" : "No votes yet. You can be first!";
  const sub = !picked ? "Pick one member, then change it anytime." : me?.login && !signedIn ? "Sign in to add your vote to the count." : "Changed your mind? Vote for someone else.";

  return (
    <>
      <h1 className="title poll-title">Who is your {sampleGroup.name} favorite?</h1>
      <div className="say say-center">
        <Mascot size={140} />
        <div aria-live="polite">
          <Bubble><div className="say-main">{say}</div><div className="say-sub">{sub}</div></Bubble>
        </div>
      </div>
      <div className="poll">
        {members.map((m) => {
          const id = memberId(sampleGroup, m);
          const on = m === picked;
          const votes = votesFor(id);
          return (
            <div key={id} className={on ? "poll-row is-picked" : "poll-row"}>
              <AnimalFace animal={m.animal} size={76} />
              <div className="poll-bar">
                <div><b>{m.name}</b><span>{plural(votes)}</span></div>
                <Bar percent={total ? (votes / total) * 100 : 0} />
              </div>
              <StarButton on={on} yes="Voted" no="Vote" name={on ? m.name : `for ${m.name}`} offLook="pink" onClick={() => setVote(id)} />
            </div>
          );
        })}
      </div>
      <div className="row poll-links">
        {picked && me?.login && !signedIn && <ButtonLink href="/account">Sign in</ButtonLink>}
        <ButtonLink href={memberHref(sampleGroup, members[0])}>See profiles<span className="desktop-only"> first</span></ButtonLink>
        {picked && <Button onClick={() => setVote(null)}>Remove my vote</Button>}
      </div>
    </>
  );
}
