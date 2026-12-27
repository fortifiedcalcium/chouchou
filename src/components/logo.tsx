"use client";

import { useEffect, useRef, useState } from "react";
import { celebrate, stayStill } from "@/lib/feel";

const STILL = "(prefers-reduced-motion: reduce)";
const jelly = ["none", "scale(1.04, 0.95) rotate(-1.5deg)", "scale(0.98, 1.04) rotate(1.2deg)", "scale(1.01, 0.99)", "none"];
const jump = ["none", "scale(1.06, 0.88)", "translateY(-9%) scale(0.98, 1.05) rotate(-2deg)", "scale(1.04, 0.93)", "none"];

/** The big logo on Home. The letters drop in when the page opens. It wobbles under the mouse and jumps when tapped. */
export function BigLogo() {
  const ref = useRef<HTMLImageElement>(null);
  const move = (steps: string[], duration: number) => {
    if (!stayStill()) ref.current?.animate({ transform: steps }, { duration, easing: "ease-in-out" });
  };
  return (
    <picture>
      <source media={STILL} srcSet="/logo.svg" />
      <source media="(max-width: 899px)" srcSet="/logo-small-moving.svg" />
      <img ref={ref} src="/logo-moving.svg" alt="Chouchou" width={720} height={227} onPointerEnter={(e) => { if (e.pointerType === "mouse") move(jelly, 560); }} onClick={(e) => { move(jump, 640); celebrate(e.currentTarget); }} />
    </picture>
  );
}

/** The logo in the phone header. */
export const PhoneLogo = () => (
  <picture className="logo-phone">
    <source media={STILL} srcSet="/logo-small.svg" />
    <img src="/logo-small-moving.svg" alt="" />
  </picture>
);

/** The logo on the loading screen, where the star hops over the letters. It is made by `npm run logo`. */
export const LoadingLogo = () => (
  <picture className="loading-logo">
    <source media={STILL} srcSet="/logo-small.svg" />
    <img src="/logo-loading.svg" alt="" width={635} height={278} />
  </picture>
);

/** Gets the loading logo once the page is complete, or at once when something is already waiting. True when it is there: until then the star shows alone. */
export function useLoadingLogo(now: boolean) {
  const [here, setHere] = useState(false);
  const kept = useRef<HTMLImageElement>(null); // Held, so the browser does not let go of it.
  useEffect(() => {
    const get = () => {
      if (kept.current) return;
      const img = new Image();
      kept.current = img;
      img.onload = () => setHere(true);
      img.src = stayStill() ? "/logo-small.svg" : "/logo-loading.svg";
    };
    if (now || document.readyState === "complete") get(); else window.addEventListener("load", get, { once: true });
    return () => window.removeEventListener("load", get);
  }, [now]);
  return here;
}
