"use client";

import { edited } from "@/lib/fact-edits";
import { socialRow } from "@/lib/social";
import { useEdits } from "@/lib/use-edits";
import { useLang } from "./lang";
import { Icon } from "./ui";

type Row = { label: string; en: string; value?: string };
const groupOf = (about: string) => about.split("/")[0];

/** One detail of a page, with the owner's change if there is one. */
export function EditedText({ about, en, value }: { about: string; en: string; value: string }) {
  const lang = useLang();
  return edited(useEdits(groupOf(about)), about, en, lang, value);
}

/** The details of a member. A row without a value does not show. */
export function DetailRows({ about, rows }: { about: string; rows: Row[] }) {
  const lang = useLang();
  const edits = useEdits(groupOf(about));
  const shown = rows.map((r) => ({ ...r, value: edited(edits, about, r.en, lang, r.value) })).filter((r) => r.value);
  return <dl>{shown.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}

/** A member's own accounts, under the photo. */
export function Socials({ about, rows }: { about: string; rows: { site: string; shown: string; link: string }[] }) {
  const lang = useLang();
  const edits = useEdits(groupOf(about));
  const shown = ["Instagram", "TikTok", "YouTube"].flatMap((site) => {
    const row = rows.find((r) => r.site === site);
    const name = edited(edits, about, site, lang, row?.shown);
    return name ? [socialRow(site, name, name === row?.shown ? row.link : undefined)] : [];
  });
  return (
    <div className="socials">
      {shown.map(({ site, icon, shown: name, link }) => (
        <div key={site}><a href={link} className="social-link" aria-label={`${site}: ${name}`}><Icon name={icon} size={22} stroke={2.4} /><span>{name}</span></a></div>
      ))}
    </div>
  );
}
