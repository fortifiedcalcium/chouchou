import type { FanStyle } from "@/lib/fan-rules";
import type { Badge } from "@/lib/milestone-rules";
import { everyone, memberHref, memberId, memberSlot } from "@/lib/data";
import { everyoneIn } from "@/lib/i18n/names";
import { AnimalFace, type Animal } from "./art";
import { BadgeLabel } from "./badge";
import { Link, useLang, useWords } from "./lang";
import { Frame, Photo } from "./photo";

export const colorsOf = (color: FanStyle["color"]) => ({ ring: color === "pink" ? "var(--pink)" : `var(--ring-${color})`, tint: `var(--tint-${color})` });

/** A fan's animal, dressed up, in their color, with their line. The same on the profile, the card and while choosing. */
export function FanLook({ animal, color, wears, says, badge }: { animal: Animal; /** For contributors. */ badge?: Badge | null } & Pick<FanStyle, "color" | "wears" | "says">) {
  const t = useWords();
  return (
    <div className="fan-look lively">
      <Frame className="frame-fan" shape="scallop" {...colorsOf(color)}><AnimalFace animal={animal} wears={wears} size={118} feeling="happy" /></Frame>
      {badge && <BadgeLabel badge={badge} />}
      {says !== "none" && <p className="fan-says">{t.sayings[says]}</p>}
    </div>
  );
}

/** The one member a fan chose to show. */
export function FanFavorite({ id }: { id: string | null }) {
  const t = useWords();
  const people = everyoneIn(useLang());
  const found = people[everyone.findIndex(({ group, member }) => memberId(group, member) === id)];
  if (!found) return null;
  const { group, member } = found;
  return (
    <Link href={memberHref(group, member)} className="fan-favorite lively">
      <span className="fan-sticker" style={{ "--tint": member.tint, "--ring": group.ring } as React.CSSProperties}>
        <Photo slot={memberSlot(group, member)} label={<AnimalFace animal={member.animal} size={34} />} alt="" />
      </span>
      <span><span className="muted">{t.myFavorite}</span><b>{member.name}</b><span className="muted">{group.name}</span></span>
    </Link>
  );
}
