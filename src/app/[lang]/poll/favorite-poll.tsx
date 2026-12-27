"use client";

import { useEffect, useState } from "react";
import { useWords } from "@/components/lang";
import { Mascot } from "@/components/mascot";
import { GroupTabs } from "@/components/group-tabs";
import { Frame, Photo } from "@/components/photo";
import { Bar, Bubble, Button, ButtonLink, StarButton } from "@/components/ui";
import { memberHref, memberId, memberSlot, type Group } from "@/lib/data";
import { feel } from "@/lib/feel";
import { setVote, useAccount } from "@/lib/saved";
import { patience, useWait } from "@/lib/waiting";

type Counts = { votes: Record<string, number>; mine?: string };

export function FavoritePoll({ group }: { group: Group }) {
  const t = useWords();
  const { saved, me, lost, countedVotes } = useAccount();
  const { members, slug } = group;
  const vote = saved.votes[slug];
  const countedVote = countedVotes[slug];
  const picked = members.find((m) => memberId(group, m) === vote);
  const signedIn = Boolean(me?.user);
  const known = me !== null || lost;

  // Count again each time the server confirms our vote.
  const [counts, setCounts] = useState<Counts>({ votes: {} });
  const [loaded, setLoaded] = useState<{ slug: string; failed?: boolean }>();
  const [turn, setTurn] = useState(0);
  useWait(loaded?.slug !== slug ? "loading" : loaded.failed ? "failed" : "done", () => { setLoaded(undefined); setTurn((n) => n + 1); });
  useEffect(() => {
    if (!known) return;
    let live = true;
    fetch(`/api/votes?group=${slug}`, { signal: patience() })
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then((votes) => { if (live) { setCounts({ votes, mine: countedVote }); setLoaded({ slug }); } })
      .catch(() => live && setLoaded((l) => (l?.slug === slug && !l.failed ? l : { slug, failed: true })));
    return () => { live = false; };
  }, [known, countedVote, slug, turn]);

  // Everyone else's votes, plus ours. A vote counts only when it belongs to an account.
  const votesFor = (id: string) => (counts.votes[id] ?? 0) - (counts.mine === id ? 1 : 0) + (signedIn && vote === id ? 1 : 0);
  const total = members.reduce((sum, m) => sum + votesFor(memberId(group, m)), 0);

  const say = picked ? t.gotStar(picked.name) : total ? t.whoGetsStar : t.noVotes;
  const askSignIn = Boolean(picked && me?.login && !signedIn);
  const sub = !picked ? t.pickOne : askSignIn ? t.signInToCount : t.changedMind;

  return (
    <>
      <GroupTabs page="poll" current={group} />
      <h1 className="title poll-title">{t.whoIsFavorite(group.name)}</h1>
      <div className="say say-center">
        <Mascot size={140} />
        <div aria-live="polite">
          <Bubble><div className="say-main">{say}</div><div className="say-sub">{sub}</div>{askSignIn && <ButtonLink look="pink" href="/account" className="say-btn">{t.signIn}</ButtonLink>}</Bubble>
        </div>
      </div>
      <div className="poll">
        {members.map((m) => {
          const id = memberId(group, m);
          const on = m === picked;
          const votes = votesFor(id);
          return (
            <div key={id} className={on ? "poll-row lively is-picked" : "poll-row lively"}>
              <div className="poll-photo">
                <Frame className="frame-poll" shape={m.shape} tint={m.tint} animal={m.animal} feeling={on ? "happy" : undefined}>
                  <Photo slot={memberSlot(group, m)} label="" alt="" />
                </Frame>
              </div>
              <div className="poll-bar">
                <div><b>{m.name}</b><span>{t.votes(votes)}</span></div>
                <Bar percent={total ? (votes / total) * 100 : 0} />
              </div>
              <StarButton on={on} yes={t.voted} no={t.vote} name={on ? t.withName(t.voted, m.name) : t.voteFor(m.name)} offLook="pink" onClick={() => setVote(slug, id)} />
            </div>
          );
        })}
      </div>
      <div className="row poll-links">
        <ButtonLink href={memberHref(group, members[0])}>{t.seeProfiles}</ButtonLink>
        {picked && <Button onClick={() => { feel("sad"); setVote(slug, null); }}>{t.removeVote}</Button>}
      </div>
    </>
  );
}
