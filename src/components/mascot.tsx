"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { onFeel, stayStill, type Mood } from "@/lib/feel";
import { STAR_200 } from "./art";

const line = { fill: "none", stroke: "#231F20", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 6 } as const;
const heart = "M0 9S-12 1-12-6A6 6 0 0 1 0-8A6 6 0 0 1 12-6C12 1 0 9 0 9Z";
const smile = <path d="M90 109q10 16 20 0z" fill="#231F20" stroke="#231F20" strokeWidth="5" strokeLinejoin="round" />;

const faces: Record<Mood, React.ReactNode> = {
  happy: <><path d="M70 98q9-13 18 0M112 98q9-13 18 0" {...line} />{smile}</>,
  calm: (
    <><g className="blink"><circle cx="79" cy="96" r="8" fill="#231F20" /><circle cx="121" cy="96" r="8" fill="#231F20" /><circle cx="82" cy="93" r="2.8" fill="#FFFFFF" /><circle cx="124" cy="93" r="2.8" fill="#FFFFFF" /></g><path d="M92 115q8-7 16 0" {...line} strokeWidth="5.5" /></>
  ),
  sleepy: <><path d="M70 96q9 9 18 0M112 96q9 9 18 0" {...line} /><ellipse className="snore" cx="100" cy="113" rx="5" ry="6" fill="#231F20" /></>,
  wow: (
    <><g className="blink"><circle cx="79" cy="94" r="10" fill="#231F20" /><circle cx="121" cy="94" r="10" fill="#231F20" /><circle cx="83" cy="90" r="3.6" fill="#FFFFFF" /><circle cx="125" cy="90" r="3.6" fill="#FFFFFF" /></g><ellipse cx="100" cy="117" rx="6" ry="8" fill="#231F20" /></>
  ),
  love: <><g fill="#D6246E"><path d={heart} transform="translate(79 96)" /><path d={heart} transform="translate(121 96)" /></g>{smile}</>,
  sad: (
    <><path d="M68 85l14-5M132 85l-14-5" {...line} strokeWidth="5" /><circle cx="79" cy="98" r="7" fill="#231F20" /><circle cx="121" cy="98" r="7" fill="#231F20" /><path d="M91 118q9-10 18 0" {...line} strokeWidth="5.5" /></>
  ),
  wink: <><circle cx="79" cy="95" r="8" fill="#231F20" /><circle cx="82" cy="92" r="2.8" fill="#FFFFFF" /><path d="M112 97q9-11 18 0" {...line} />{smile}</>,
};

const jump = ["none", "scale(1.12, 0.84)", "translateY(-20%) scale(0.94, 1.08)", "scale(1.08, 0.9)", "none"];
const moves: Partial<Record<Mood, string[]>> = {
  love: jump,
  wow: ["none", "scale(0.9)", "scale(1.14)", "none"],
  wink: ["none", "rotate(-14deg)", "rotate(11deg)", "rotate(-5deg)", "none"],
  sad: ["none", "translateY(3%) scale(1.05, 0.92)", "translateY(3%) scale(1.05, 0.92)", "none"],
};
const tapped: Mood[] = ["wink", "wow", "love"];

const partyHat = (
  <g transform="translate(128 6) rotate(17)"><path d="M-26 26L0-38L26 26Q0 36-26 26z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="14" strokeLinejoin="round" /><path d="M-26 26L0-38L26 26Q0 36-26 26z" fill="#FF9ACB" /><path d="M-17 5L10-12M-24 22L19 2" stroke="#FFFFFF" strokeWidth="6" /><circle cx="0" cy="-40" r="9" fill="#00A14B" stroke="#FFFFFF" strokeWidth="4" /></g>
);

/** The star. It breathes, looks toward the mouse, reacts to what happens on the page, and likes being tapped. */
export function Mascot({ mood = "happy", size, hat }: { mood?: Mood; size: number; hat?: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const timer = useRef(0);
  const taps = useRef(0);
  const [passing, setPassing] = useState<Mood | null>(null);
  const now = passing ?? mood;

  const react = useCallback((next: Mood) => {
    setPassing(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setPassing(null), 1500);
    const move = moves[next];
    if (move && !stayStill()) ref.current?.animate({ transform: move }, { duration: 620, easing: "ease-in-out" });
  }, []);

  useEffect(() => {
    const stop = onFeel(react);
    return () => { stop(); window.clearTimeout(timer.current); };
  }, [react]);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches || stayStill()) return;
    let frame = 0;
    const look = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const star = ref.current;
        if (!star) return;
        const box = star.getBoundingClientRect();
        const x = e.clientX - box.left - box.width / 2;
        const y = e.clientY - box.top - box.height / 2;
        const far = Math.max(Math.hypot(x, y), 200);
        star.style.setProperty("--look-x", `${((x / far) * 9).toFixed(1)}px`);
        star.style.setProperty("--look-y", `${((y / far) * 7).toFixed(1)}px`);
      });
    };
    window.addEventListener("pointermove", look, { passive: true });
    return () => { window.removeEventListener("pointermove", look); cancelAnimationFrame(frame); };
  }, []);

  return (
    <svg ref={ref} viewBox="-12 -12 224 224" width={size} height={size} aria-hidden="true" className={`mascot is-${now}`} onClick={() => react(tapped[taps.current++ % tapped.length])}>
      <path d={STAR_200} fill="#FFF200" stroke="#FFFFFF" strokeWidth="22" strokeLinejoin="round" />
      <path d={STAR_200} fill="#FFF200" stroke="var(--mascot-edge)" strokeWidth="10" strokeLinejoin="round" />
      <g className="mascot-face">
        <g key={now} className="mascot-mood">{faces[now]}</g>
        <circle cx="63" cy="110" r="8" fill="#FF9EC4" />
        <circle cx="137" cy="110" r="8" fill="#FF9EC4" />
      </g>
      {now === "sleepy" && (
        <g fill="none" stroke="var(--text)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
          <path className="snooze" d="M150 40h16l-16 18h16" /><path className="snooze" d="M178 14h12l-12 13h12" />
        </g>
      )}
      {hat && partyHat}
      {/* The hats for the holidays. "none" is written here, so that a picture drawn from the star has no hat: globals.css shows them. */}
      {!hat && <g className="for-new-year" display="none">{partyHat}</g>}
      {!hat && (
        <g className="for-christmas" display="none">
          <g transform="translate(124 8) rotate(17)" strokeLinejoin="round" strokeLinecap="round">
            <path d="M-31 20Q-26-30 8-42Q36-44 44-14Q28-22 24-14Q26 6 31 20Z" fill="#E8375F" stroke="#FFFFFF" strokeWidth="12" />
            <path d="M-31 20Q-26-30 8-42Q36-44 44-14Q28-22 24-14Q26 6 31 20Z" fill="#E8375F" />
            <path d="M-32 23Q0 31 32 23" fill="none" stroke="#FFD9E7" strokeWidth="21" /><path d="M-32 23Q0 31 32 23" fill="none" stroke="#FFFFFF" strokeWidth="16" />
            <circle cx="44" cy="-9" r="12" fill="#FFFFFF" stroke="#FFD9E7" strokeWidth="3" />
          </g>
        </g>
      )}
    </svg>
  );
}
