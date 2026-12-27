import type { Badge } from "@/lib/milestone-rules";
import { SCALLOP_200, STAR_24 } from "./art";
import { useWords } from "./lang";

/** The seal of a contributor, in bronze, silver or gold. */
export function Seal({ badge, size, named }: { badge: Badge; size: number; /** Says which one it is, where no word stands beside it. */ named?: boolean }) {
  const t = useWords();
  return (
    <svg className="seal" viewBox="-8 -8 216 216" width={size} height={size} {...(named ? { role: "img", "aria-label": t.badgeOf(t.badges[badge]) } : { "aria-hidden": true })}>
      <path d={SCALLOP_200} fill={`var(--${badge})`} stroke={`var(--${badge}-edge)`} strokeWidth="14" />
      <path d={STAR_24} fill="#fff" transform="translate(46 46) scale(4.5)" />
    </svg>
  );
}

/** The seal with its word, on the profile and fan card of a contributor. */
export function BadgeLabel({ badge }: { badge: Badge }) {
  const t = useWords();
  return <p className="badge" style={{ "--fill": `var(--${badge})`, "--edge": `var(--${badge}-edge)` } as React.CSSProperties}><Seal badge={badge} size={26} />{t.badgeOf(t.badges[badge])}</p>;
}
