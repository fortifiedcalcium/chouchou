"use client";

import { useEffect, useState } from "react";
import { AnimalFace } from "@/components/art";
import { Mascot } from "@/components/mascot";
import { GroupTabs } from "@/components/group-tabs";
import { Bar, Bubble, Button, ButtonLink, StarButton } from "@/components/ui";
import { memberHref, memberId, type Group } from "@/lib/data";
import { feel } from "@/lib/feel";
import { setVote, useAccount } from "@/lib/saved";

type Counts = { votes: Record<string, number>; mine?: string };
const plural = (n: number) => `${n} ${n === 1 ? "vote" : "votes"}`;

export function FavoritePoll({ group }: { group: Group }) {
  const { saved, me, countedVotes } = useAccount();
  const { members, slug } = group;
  const vote = saved.votes[slug];
  const countedVote = countedVotes[slug];
  const picked = members.find((m) => memberId(group, m) === vote);
  const signedIn = Boolean(me?.user);
  const known = me !== null;

  // Count again each time the server confirms our vote.
  const [counts, setCounts] = useState<Counts>({ votes: {} });
  useEffect(() => {
    if (!known) return;
    let live = true;
    fetch(`/api/votes?group=${slug}`)
      .then((r) => (r.ok ? r.json() : {}))
      .then((votes) => live && setCounts({ votes, mine: countedVote }))
      .catch(() => {});
    return () => { live = false; };
  }, [known, countedVote, slug]);

  // Everyone else's votes, plus ours. A vote counts only when it belongs to an account.
  const votesFor = (id: string) => (counts.votes[id] ?? 0) - (counts.mine === id ? 1 : 0) + (signedIn && vote === id ? 1 : 0);
  const total = members.reduce((sum, m) => sum + votesFor(memberId(group, m)), 0);

  const say = picked ? `${picked.name} got your star!` : total ? "Who gets your star?" : "No votes yet. You can be first!";
  const sub = !picked ? "Pick one member, then change it anytime." : me?.login && !signedIn ? "Sign in to add your vote to the count." : "Changed your mind? Vote for someone else.";

  return (
    <>
      <GroupTabs page="poll" current={group} />
      <h1 className="title poll-title">Who is your {group.name} favorite?</h1>
      <div className="say say-center">
        <Mascot size={140} />
        <div aria-live="polite">
          <Bubble><div className="say-main">{say}</div><div className="say-sub">{sub}</div></Bubble>
        </div>
      </div>
      <div className="poll">
        {members.map((m) => {
          const id = memberId(group, m);
          const on = m === picked;
          const votes = votesFor(id);
          return (
            <div key={id} className={on ? "poll-row lively is-picked" : "poll-row lively"}>
              <AnimalFace animal={m.animal} size={76} feeling={on ? "happy" : undefined} />
              <div className="poll-bar">
                <div><b>{m.name}</b><span>{plural(votes)}</span></div>
                <Bar percent={total ? (votes / total) * 100 : 0} />
              </div>
              <StarButton on={on} yes="Voted" no="Vote" name={on ? m.name : `for ${m.name}`} offLook="pink" onClick={() => setVote(slug, id)} />
            </div>
          );
        })}
      </div>
      <div className="row poll-links">
        {picked && me?.login && !signedIn && <ButtonLink href="/account">Sign in</ButtonLink>}
        <ButtonLink href={memberHref(group, members[0])}>See profiles<span className="desktop-only"> first</span></ButtonLink>
        {picked && <Button onClick={() => { feel("sad"); setVote(slug, null); }}>Remove my vote</Button>}
      </div>
    </>
  );
}
