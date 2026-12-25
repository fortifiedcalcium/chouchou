"use client";

import { useState } from "react";
import { useWords } from "@/components/lang";
import { Mascot } from "@/components/mascot";
import { Frame, Photo } from "@/components/photo";
import { Button, ButtonLink, SearchBox, StarButton } from "@/components/ui";
import { groups, groupSlot } from "@/lib/data";
import { hangulNames } from "@/lib/i18n/names";
import { matches } from "@/lib/match";
import { toggle, useSaved } from "@/lib/saved";

const shapes = ["circle", "square", "egg", "dome"] as const;

export function GroupPicker() {
  const t = useWords();
  const { follows } = useSaved();
  const [query, setQuery] = useState("");
  const [onlyMine, setOnlyMine] = useState(false);
  const following = groups.filter((g) => follows.includes(g.slug)).length;
  const shown = groups.filter((g) => matches([g.name, hangulNames[g.slug]], query) && (!onlyMine || follows.includes(g.slug)));

  return (
    <>
      <div className="groups-head">
        <h1 className="title">{t.pickGroup}</h1>
        <SearchBox id="group-search" label={t.searchGroups} clear={t.clearSearch} placeholder={t.searchGroup} value={query} onChange={setQuery} />
      </div>
      <div className="groups-filter">
        <Button look={onlyMine ? "surface" : "pink"} aria-pressed={!onlyMine} onClick={() => setOnlyMine(false)}>{t.allGroups}</Button>
        <Button look={onlyMine ? "pink" : "surface"} aria-pressed={onlyMine} onClick={() => setOnlyMine(true)}>{t.followingCount(following)}</Button>
        <p className="muted">{t.followHint}</p>
      </div>
      <div className="groups-grid">
        {shown.map((g) => (
          <div key={g.slug} className="group-card lively">
            <Frame className="frame-card" shape={shapes[groups.indexOf(g) % 4]} tint={g.tint} ring={g.ring}>
              <Photo slot={groupSlot(g)} label={t.photo} alt={g.name} />
            </Frame>
            <h2 className={g.name.length > 10 ? "is-long" : undefined}>{g.name}</h2>
            <div className="group-actions">
              <ButtonLink look="pink" href={`/groups/${g.slug}`}>{t.seeMembers}</ButtonLink>
              <StarButton on={follows.includes(g.slug)} yes={t.following} no={t.follow} name={t.withName(follows.includes(g.slug) ? t.following : t.follow, g.name)} onLook="quiet" offLook="quiet" onClick={() => toggle("follows", g.slug)} />
            </div>
          </div>
        ))}
      </div>
      {shown.length === 0 && (
        <div className="empty">
          <Mascot size={150} mood="wow" />
          <p>{t.noGroup}</p>
          <Button look="pink" onClick={() => { setQuery(""); setOnlyMine(false); }}>{t.showAll}</Button>
        </div>
      )}
    </>
  );
}
