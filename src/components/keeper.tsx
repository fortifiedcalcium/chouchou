"use client";

import { APPLICATIONS_OPEN } from "@/lib/apply-rules";
import { useKeepers } from "@/lib/use-keepers";
import { AnimalFace } from "./art";
import { GoldSeal } from "./gold-badge";
import { useWords } from "./lang";
import { Mascot } from "./mascot";
import { ButtonLink } from "./ui";

/** At the end of a group page: who looks after it, or that it is looking for someone. */
export function Keeper({ group, name }: { group: string; name: string }) {
  const t = useWords();
  const keepers = useKeepers();
  if (!keepers) return null;
  const has = group in keepers;
  const fan = keepers[group];
  if (!has && !APPLICATIONS_OPEN) return null;
  return (
    <section className="card keeper">
      {has ? <AnimalFace animal={fan?.animal ?? "bunny"} size={72} /> : <Mascot size={72} />}
      <div>
        <h2>{has ? (fan ? t.keeperBy(fan.nickname) : t.keeperFan) : t.keeperNone(name)}{has && <> <GoldSeal size={26} /></>}</h2>
        <p>{has ? t.keeperHint : t.keeperNoneHint(name)}</p>
      </div>
      {!has && <ButtonLink look="pink" href={`/apply?group=${group}`}>{t.keeperGo(name)}</ButtonLink>}
    </section>
  );
}
