"use client";

import { useEffect, useState } from "react";
import { AnimalFace, STAR_200, type Animal, type Feeling } from "./art";
import type { Shape } from "@/lib/data";

// Pages are pre-built, so the list of uploaded photos is fetched once per visit.
let request: Promise<Record<string, string>> | undefined;
const loadPhotos = (): Promise<Record<string, string>> =>
  (request ??= fetch("/api/photos")
    .then((r) => (r.ok ? r.json() : {}))
    .catch(() => ({})));

/** The uploaded photo for a slot, or a labelled placeholder. */
export function Photo({ slot, label, alt, large }: { slot: string; label: string; alt: string; large?: boolean }) {
  const [version, setVersion] = useState<string>();
  useEffect(() => {
    let live = true;
    loadPhotos().then((all) => live && setVersion(all[slot]));
    return () => { live = false; };
  }, [slot]);
  if (!version) return <>{label}</>;
  return <img src={`/photos/${slot}/${version}-${large ? 1200 : 480}.webp`} alt={alt} className="photo-img" onError={() => setVersion(undefined)} />;
}

/** A photo in a sticker frame. Sizes come from the CSS class. */
export function Frame({ className, shape, tint, ring = "var(--pink)", animal, animalClass, feeling, children }: {
  className: string; shape: Shape | "egg" | "dome" | "tall"; tint: string; ring?: string; animal?: Animal; animalClass?: string; feeling?: Feeling; children: React.ReactNode;
}) {
  const colors = { "--tint": tint, "--ring": ring } as React.CSSProperties;
  return (
    <div className={`frame ${className} shape-${shape}`} style={colors}>
      {shape === "star" && (
        <svg viewBox="0 0 300 300" aria-hidden="true" className="star-ring">
          <path d={STAR_200} transform="translate(24 24) scale(1.26)" className="star-ring-outer" />
          <path d={STAR_200} transform="translate(24 24) scale(1.26)" className="star-ring-inner" />
        </svg>
      )}
      <div className="frame-photo">{children}</div>
      {animal && <span className={`frame-animal ${animalClass ?? ""}`}><AnimalFace animal={animal} size={48} feeling={feeling} /></span>}
    </div>
  );
}

/** The star-shaped cutout, shared by every star frame on the page. */
export function StarCutout() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <clipPath id="star-cutout" clipPathUnits="objectBoundingBox"><path d={STAR_200} transform="scale(0.005)" /></clipPath>
    </svg>
  );
}
