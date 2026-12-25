"use client";

import { useWords } from "./lang";
import { Mascot } from "./mascot";
import { ButtonLink, Icon } from "./ui";

export function NotFound() {
  const t = useWords();
  return (
    <main>
      <div className="empty no-star">
        <Mascot size={160} mood="wow" />
        <h1>{t.noStar}</h1>
        <p>{t.noPage}</p>
        <ButtonLink look="pink" href="/groups">{t.seeAllGroups}<Icon name="right" /></ButtonLink>
      </div>
    </main>
  );
}
