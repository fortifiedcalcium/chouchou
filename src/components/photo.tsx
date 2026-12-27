"use client";

import { useEffect, useState } from "react";
import { AnimalFace, SCALLOP_200, type Animal, type Feeling } from "./art";
import { forgetEarlyPhotos } from "@/lib/early-photos";
import { photoNow, sizeFor, spotOf, spotStyle, type Size } from "@/lib/photo-rules";
import { groups, groupSlot, memberSlot, type Group, type Member, type Shape } from "@/lib/data";

// Pages are pre-built, so the list of uploaded photos is fetched once per visit.
let request: Promise<Record<string, string>> | undefined;
const loadPhotos = (): Promise<Record<string, string>> =>
  (request ??= window.chouchouPhotos ?? fetch("/api/photos")
    .then((r) => (r.ok ? r.json() : {}))
    .catch(() => ({})));

/** After posting, so new photos show without opening the page again. */
export async function refreshPhotos() {
  request = fetch("/api/photos", { cache: "reload" }).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  await request;
  forgetEarlyPhotos();
}

function usePhoto(slot: string) {
  const [version, setVersion] = useState<string>();
  useEffect(() => {
    let live = true;
    loadPhotos().then((all) => live && setVersion(all[slot]));
    return () => { live = false; };
  }, [slot]);
  return [version, setVersion] as const;
}

/** The uploaded photo for a slot, or a labelled placeholder. */
export function Photo({ slot, label, alt, large }: { slot: string; label: React.ReactNode; alt: string; large?: boolean }) {
  const [saved, setSaved] = usePhoto(slot);
  if (!saved) return <span data-photo={slot} className="photo-wait">{label}{alt && <noscript><img src={photoNow(slot)} alt={alt} className="photo-img" /></noscript>}</span>;
  const [version, x, y, zoom] = saved.split(" ");
  const spot = spotOf({ place: `${x} ${y}`, zoom: Number(zoom) });
  const size = sizeFor(spot, large);
  const file = (s: Size) => `/photos/${slot}/${version}-${s}.webp`;
  // The large photo has the small one behind it, so a slow connection shows something soon.
  const small = size > sizeFor(spot) ? { backgroundImage: `url("${file(480)}")`, backgroundSize: "cover", backgroundPosition: `${spot.x}% ${spot.y}%` } : {};
  const early = typeof window !== "undefined" && window.chouchouEarly?.[slot];
  return <img loading={early ? "eager" : "lazy"} src={file(size)} alt={alt} className="photo-img" style={{ ...spotStyle(spot), ...small }} onError={() => { forgetEarlyPhotos(); setSaved(undefined); }} />;
}

/** A photo that is not on the site: just chosen, or in a draft that only its writer and the owner can open. */
export function DraftPhoto({ photo, from, headers, alt }: { photo?: Blob; from: string; headers?: Record<string, string>; alt: string }) {
  const [src, setSrc] = useState<string>();
  useEffect(() => {
    let url = "";
    let live = true;
    const use = (blob: Blob) => { if (live) setSrc((url = URL.createObjectURL(blob))); };
    if (photo) use(photo);
    else fetch(from, { headers, signal: AbortSignal.timeout(20_000) }).then(async (r) => { if (r.ok) use(await r.blob()); }).catch(() => {});
    return () => { live = false; if (url) URL.revokeObjectURL(url); };
  }, [photo, from, headers]);
  return src ? <img src={src} alt={alt} className="photo-img" /> : null;
}

/** The shape of a group's photo on the Groups page. */
export const groupShape = (g: Group) => (["circle", "square", "egg", "dome"] as const)[groups.indexOf(g) % 4];

/** A photo in a sticker frame. Sizes come from the CSS class. */
export function Frame({ className, shape, tint, ring = "var(--pink)", animal, animalClass, feeling, children }: {
  className: string; shape: Shape | "egg" | "dome" | "tall"; tint: string; ring?: string; animal?: Animal; animalClass?: string; feeling?: Feeling; children: React.ReactNode;
}) {
  const colors = { "--tint": tint, "--ring": ring } as React.CSSProperties;
  return (
    <div className={`frame ${className} shape-${shape}`} style={colors}>
      {shape === "scallop" && (
        <svg viewBox="0 0 200 200" aria-hidden="true" className="scallop-ring">
          <path d={SCALLOP_200} className="scallop-ring-outer" />
          <path d={SCALLOP_200} className="scallop-ring-inner" />
        </svg>
      )}
      <div className="frame-photo">{children}</div>
      {animal && <span className={`frame-animal ${animalClass ?? ""}`}><AnimalFace animal={animal} size={48} feeling={feeling} /></span>}
    </div>
  );
}

/** The photo of someone whose birthday is next, in a white frame. Shows nothing until there is a photo. */
export function BirthdayPhoto({ group, member }: { group: Group; member: Member }) {
  const slot = memberSlot(group, member);
  const [version] = usePhoto(slot);
  if (!version) return null;
  return <Frame className="frame-birthday" shape="scallop" tint={member.tint} ring="var(--field)"><Photo slot={slot} label="" alt={member.name} /></Frame>;
}

/** The group photo beside the group of the week. Its frame is there from the start, and goes if there is no photo. */
export function WeekPhoto({ group }: { group: Group }) {
  const slot = groupSlot(group);
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    let live = true;
    loadPhotos().then((all) => live && setMissing(!all[slot]));
    return () => { live = false; };
  }, [slot]);
  if (missing) return null;
  return <Frame className="frame-week" shape="square" tint={group.tint} ring={group.ring}><Photo slot={slot} label="" alt={group.name} /></Frame>;
}

/** The flower-edged cutout, shared by every scallop frame on the page. */
export function ScallopCutout() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <clipPath id="scallop-cutout" clipPathUnits="objectBoundingBox"><path d={SCALLOP_200} transform="scale(0.005)" /></clipPath>
    </svg>
  );
}
