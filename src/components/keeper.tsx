"use client";

import { APPLICATIONS_OPEN } from "@/lib/apply-rules";
import { listOf } from "@/lib/i18n/lang";
import { useKeepers } from "@/lib/use-keepers";
import { AnimalFace } from "./art";
import { GoldSeal } from "./gold-badge";
import { useLang, useWords } from "./lang";
import { Mascot } from "./mascot";
import { ButtonLink } from "./ui";

/** At the end of a group page: who looks after it, or that it is looking for someone. More people can always join. */
export function Keeper({ group, name }: { group: string; name: string }) {
  const lang = useLang();
  const t = useWords();
  const keepers = useKeepers();
  if (!keepers) return null;
  const all = keepers[group] ?? [];
  const named = all.filter((k) => k !== null);
  const has = all.length > 0;
  if (!has && !APPLICATIONS_OPEN) return null;
  const faces = named.length ? named.slice(0, 3).map((k) => k.animal) : (["bunny"] as const);
  return (
    <section className="card keeper">
      {has ? <div className="keeper-faces">{faces.map((animal, i) => <AnimalFace key={i} animal={animal} size={72} />)}</div> : <Mascot size={72} />}
      <div>
        <h2>{!has ? t.keeperNone(name) : named.length ? t.keeperBy(listOf(lang, named.map((k) => k.nickname)), named.length) : t.keeperFan(all.length)}{has && <> <GoldSeal size={26} /></>}</h2>
        <p>{has ? t.keeperHint(all.length) : t.keeperNoneHint(name)}</p>
      </div>
      {APPLICATIONS_OPEN && <ButtonLink look={has ? "quiet" : "pink"} href={`/apply?group=${group}`}>{t.keeperGo(name)}</ButtonLink>}
    </section>
  );
}
