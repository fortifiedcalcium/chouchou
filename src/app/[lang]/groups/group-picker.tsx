"use client";

import { useState } from "react";
import { GroupFrom } from "@/components/group-from";
import { useWords } from "@/components/lang";
import { Mascot } from "@/components/mascot";
import { Frame, groupShape, Photo } from "@/components/photo";
import { SiteSearch } from "@/components/site-search";
import { Button, ButtonLink, StarButton } from "@/components/ui";
import { groups, groupSlot } from "@/lib/data";
import { toggle, useSaved } from "@/lib/saved";


export function GroupPicker() {
  const t = useWords();
  const { follows } = useSaved();
  const [onlyMine, setOnlyMine] = useState(false);
  const following = groups.filter((g) => follows.includes(g.slug)).length;
  const shown = groups.filter((g) => !onlyMine || follows.includes(g.slug));

  return (
    <>
      <div className="groups-head">
        <h1 className="title">{t.pickGroup}</h1>
        <SiteSearch />
      </div>
      <div className="groups-filter">
        <Button look={onlyMine ? "surface" : "pink"} aria-pressed={!onlyMine} onClick={() => setOnlyMine(false)}>{t.allGroups}</Button>
        <Button look={onlyMine ? "pink" : "surface"} aria-pressed={onlyMine} onClick={() => setOnlyMine(true)}>{t.followingCount(following)}</Button>
        <p className="muted">{t.followHint}</p>
      </div>
      <div className="groups-grid">
        {shown.map((g) => (
          <div key={g.slug} className="group-card lively">
            <Frame className="frame-card" shape={groupShape(g)} tint={g.tint} ring={g.ring}>
              <Photo slot={groupSlot(g)} label={t.photo} alt={g.name} />
            </Frame>
            <div>
              <h2 className={g.name.length > 10 ? "is-long" : undefined}>{g.name}</h2>
              <GroupFrom country={g.country} />
            </div>
            <div className="group-actions">
              <ButtonLink look="pink" href={`/groups/${g.slug}`}>{t.seeMembers}</ButtonLink>
              <StarButton on={follows.includes(g.slug)} yes={t.following} no={t.follow} name={t.withName(follows.includes(g.slug) ? t.following : t.follow, g.name)} onLook="quiet" offLook="quiet" onClick={() => toggle("follows", g.slug)} />
            </div>
          </div>
        ))}
        {!onlyMine && (
          <div className="more-groups">
            <Mascot size={120} />
            <div><h2>{t.moreGroups}</h2><p>{t.moreGroupsHint}</p></div>
          </div>
        )}
      </div>
      {shown.length === 0 && (
        <div className="empty">
          <Mascot size={150} mood="wow" />
          <p>{t.noGroup}</p>
          <Button look="pink" onClick={() => setOnlyMine(false)}>{t.showAll}</Button>
        </div>
      )}
    </>
  );
}
