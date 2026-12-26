import { SCALLOP_200, STAR_24 } from "./art";
import { useWords } from "./lang";

/** The gold seal of contributors. */
export function GoldSeal({ size }: { size: number }) {
  return (
    <svg className="gold-seal" viewBox="-8 -8 216 216" width={size} height={size} aria-hidden="true">
      <path d={SCALLOP_200} fill="var(--gold)" stroke="var(--gold-edge)" strokeWidth="14" />
      <path d={STAR_24} fill="#fff" transform="translate(46 46) scale(4.5)" />
    </svg>
  );
}

/** The seal with its word, on the profile and fan card of a contributor. */
export function GoldBadge() {
  return <p className="gold-badge"><GoldSeal size={26} />{useWords().roles.contributor[0]}</p>;
}
