"use client";

import { useState } from "react";
import { Mascot } from "@/components/art";
import { Frame, Photo } from "@/components/photo";
import { Button, ButtonLink, SearchBox, StarButton } from "@/components/ui";
import { groups, groupSlot, isFull } from "@/lib/data";
import { matches } from "@/lib/match";
import { toggle, useSaved } from "@/lib/saved";

const shapes = ["circle", "square", "egg", "dome"] as const;

export function GroupPicker() {
  const { follows } = useSaved();
  const [query, setQuery] = useState("");
  const [onlyMine, setOnlyMine] = useState(false);
  const [note, setNote] = useState("");
  const following = groups.filter((g) => follows.includes(g.slug)).length;
  const shown = groups.filter((g) => matches(g.name, query) && (!onlyMine || follows.includes(g.slug)));

  return (
    <>
      <div className="groups-head">
        <h1 className="title">Pick a group</h1>
        <SearchBox id="group-search" label="Search groups" placeholder="Search a group" value={query} onChange={(v) => { setQuery(v); setNote(""); }} />
      </div>
      <div className="groups-filter">
        <Button look={onlyMine ? "surface" : "pink"} aria-pressed={!onlyMine} onClick={() => setOnlyMine(false)}>All groups</Button>
        <Button look={onlyMine ? "pink" : "surface"} aria-pressed={onlyMine} onClick={() => setOnlyMine(true)}>Following ({following})</Button>
        <p aria-live="polite" className="muted">{note || "Follow a group to find it faster next time."}</p>
      </div>
      <div className="groups-grid">
        {shown.map((g) => (
          <div key={g.slug} className="group-card">
            <Frame className="frame-card" shape={shapes[groups.indexOf(g) % 4]} tint={g.tint} ring={g.ring}>
              <Photo slot={groupSlot(g)} label="Photo" alt={g.name} />
            </Frame>
            <h2 className={g.name.length > 10 ? "is-long" : undefined}>{g.name}</h2>
            <div className="group-actions">
              {isFull(g) ? (
                <ButtonLink look="pink" href={`/groups/${g.slug}`}>See members</ButtonLink>
              ) : (
                <Button look="pink" onClick={() => setNote(`${g.name} is not filled in yet. BLACKPINK is the sample group.`)}>See members</Button>
              )}
              <StarButton on={follows.includes(g.slug)} yes="Following" no="Follow" name={g.name} onLook="quiet" offLook="quiet" onClick={() => toggle("follows", g.slug)} />
            </div>
          </div>
        ))}
      </div>
      {shown.length === 0 && (
        <div className="empty">
          <Mascot size={150} mood="wow" />
          <p>No group here yet</p>
          <Button look="pink" onClick={() => { setQuery(""); setOnlyMine(false); }}>Show all groups</Button>
        </div>
      )}
    </>
  );
}
