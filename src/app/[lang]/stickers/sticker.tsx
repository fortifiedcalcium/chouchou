"use client";

import { useEffect, useRef, useState } from "react";
import { AnimalFace } from "@/components/art";
import { useWords } from "@/components/lang";
import { Frame, Photo } from "@/components/photo";
import { Button } from "@/components/ui";
import { memberSlot, type Group, type Member } from "@/lib/data";
import { celebrate, feel, stayStill } from "@/lib/feel";
import { cornerOf, fold, folded, grab, LOOSE, REST, type Point } from "@/lib/peel";

type Shape = "circle" | "square" | "egg" | "dome";
type Hold = { x: number; y: number; size: number; from?: Point; start?: Point; to?: Point; loose?: boolean; /** Where the finger was a moment ago, for the tilt. */ was?: Point; still?: number };

/**
 * One place on the sheet. A sticker that is not collected yet waits there with a lifted corner. Pull it off with a finger
 * or the mouse and let go, or press Collect: the button does the same for everyone, also with a keyboard.
 */
export function Sticker({ group, member, shape, has, last, hint, onToggle }: {
  group: Group; member: Member; shape: Shape; has: boolean; /** The one that finishes the sheet. */ last: boolean; /** Lifts its corner once, to show how it works. */ hint: boolean; onToggle: () => void;
}) {
  const t = useWords();
  const [leaving, setLeaving] = useState(false); // Collected, but still coming off.
  const [fresh, setFresh] = useState(false); // Stuck on just now.
  const slot = useRef<HTMLDivElement>(null);
  const sticker = useRef<HTMLDivElement>(null);
  const flat = useRef<HTMLDivElement>(null);
  const flap = useRef<HTMLDivElement>(null);
  const hold = useRef<Hold>(null);
  const moving = useRef(0);
  const corner = cornerOf(shape);
  const rest = fold(corner, folded(corner, REST));

  // While something moves, only these styles change, so the page is not drawn again for every step.
  function show(from: Point, to: Point) {
    const now = fold(from, to);
    if (flat.current) flat.current.style.clipPath = now.flat;
    if (flap.current) Object.assign(flap.current.style, now.flap);
  }
  /** Runs a movement from 0 to 1, then `then`. */
  function move(ms: number, step: (at: number) => void, then?: () => void) {
    cancelAnimationFrame(moving.current);
    if (stayStill()) { step(1); then?.(); return; }
    const began = performance.now();
    const next = (time: number) => {
      const at = Math.min(1, Math.max(0, (time - began) / ms));
      step(at);
      if (at < 1) moving.current = requestAnimationFrame(next);
      else then?.();
    };
    moving.current = requestAnimationFrame(next);
  }
  /** In the air, `x` and `y` pixels from its place. `high` 1 is in the hand, 0 is on the paper. */
  function lift(x: number, y: number, high = 1) {
    if (sticker.current) sticker.current.style.transform = `translate(${x}px, ${y}px) rotate(${-5 * high}deg) scale(${1 + 0.14 * high})`;
  }
  /** It comes loose: flat again, and it turns its picture to you from the side it was pulled to. */
  function letGo([x, y]: Point) {
    show(corner, corner);
    sticker.current?.classList.add("is-loose");
    const far = Math.hypot(x, y) || 1;
    if (!stayStill()) flat.current?.animate([{ transform: `perspective(500px) rotate3d(${-y / far}, ${x / far}, 0, -82deg)`, filter: "brightness(1.35)" }, { transform: "perspective(500px) rotate3d(0, 0, 0, 0deg)", filter: "none" }], { duration: 260, easing: "cubic-bezier(0.2, 0.9, 0.3, 1.2)" });
  }
  /** Like paper in the air, it leans back against the way it moves, and light runs over it. */
  function tilt(x: number, y: number) {
    if (!flat.current || stayStill()) return;
    const most = (v: number) => Math.max(-28, Math.min(28, v));
    flat.current.style.transform = `perspective(500px) rotateX(${most(-y)}deg) rotateY(${most(x)}deg)`;
    flat.current.style.setProperty("--light", `${50 + most(x + y) * 1.6}%`);
  }

  useEffect(() => () => { cancelAnimationFrame(moving.current); clearTimeout(hold.current?.still); }, []);
  useEffect(() => {
    if (!hint || stayStill()) return;
    const wait = setTimeout(() => { if (!hold.current) move(1100, (at) => show(corner, folded(corner, REST + 0.24 * Math.sin(at * Math.PI)))); }, 1200);
    return () => clearTimeout(wait);
    // Once, when the sheet opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hint]);

  function stick() {
    setLeaving(false);
    setFresh(true);
    if (slot.current) celebrate(slot.current, last);
  }
  /** Falls onto its place, faster and faster. */
  function fall(x: number, y: number, high: number, ms = 130) {
    tilt(0, 0);
    move(ms, (at) => { const left = 1 - at * at; lift(x * left, y * left, high * left); }, stick);
  }
  /** Saved at once, so leaving the page halfway loses nothing. */
  function collect() {
    onToggle();
    setLeaving(true);
    const far = (slot.current?.offsetWidth ?? 0) * 0.55;
    if (stayStill()) return stick();
    // Off the paper, up towards you, and down with a slap.
    move(420, (at) => show(corner, folded(corner, REST + 1.1 * at * at * (3 - 2 * at))), () => {
      lift(-far, -far);
      letGo([-1, -1]);
      move(260, (at) => { const left = (1 - at) ** 2; lift(-far * left, -far * left - far * 0.3 * at, 1 + at); }, () => fall(0, -far * 0.3, 2));
    });
  }

  function down(e: React.PointerEvent) {
    if (leaving || e.button !== 0 || !e.isPrimary) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    hold.current = { x: e.clientX, y: e.clientY, size: e.currentTarget.getBoundingClientRect().width };
  }
  function drag(e: React.PointerEvent) {
    const h = hold.current;
    if (!h) return;
    const [x, y] = [e.clientX - h.x, e.clientY - h.y];
    if (h.loose) {
      lift(x, y);
      const was = h.was ?? [x, y];
      tilt((x - was[0]) * 2.4, (y - was[1]) * 2.4);
      h.was = [x, y];
      clearTimeout(h.still);
      h.still = window.setTimeout(() => tilt(0, 0), 90);
      return;
    }
    if (!h.from && Math.hypot(x, y) < 6) return;
    cancelAnimationFrame(moving.current);
    const pull: Point = [x / h.size, y / h.size];
    if (!h.from) Object.assign(h, grab(shape, pull));
    h.to = [h.start![0] + pull[0], h.start![1] + pull[1]];
    if (Math.hypot(h.to[0] - h.from![0], h.to[1] - h.from![1]) > LOOSE) {
      h.loose = true;
      letGo([h.to[0] - h.from![0], h.to[1] - h.from![1]]);
      lift(x, y);
    } else show(h.from!, h.to);
  }
  function drop(e: React.PointerEvent, stopped = false) {
    const h = hold.current;
    hold.current = null;
    if (!h) return;
    clearTimeout(h.still);
    if (h.loose) {
      const [x, y] = [e.clientX - h.x, e.clientY - h.y];
      onToggle();
      setLeaving(true);
      fall(x, y, 1, stopped ? 1 : 170);
    } else if (!h.from) {
      if (!stopped) collect();
    } else {
      // Not far enough: it folds back, and the corner stands up again.
      const { from, to } = h;
      const same = from[0] === corner[0] && from[1] === corner[1];
      const end = same ? folded(corner, REST) : from;
      move(200, (at) => show(from, [to![0] + (end[0] - to![0]) * at, to![1] + (end[1] - to![1]) * at]), () => { if (!same) move(160, (at) => show(corner, folded(corner, REST * at))); });
    }
  }

  const on = has && !leaving;
  return (
    <div className="sticker lively">
      {on ? (
        <Frame className={fresh ? "frame-sheet is-stuck" : "frame-sheet"} shape={shape} tint={member.tint} animal={member.animal} feeling="happy">
          <Photo slot={memberSlot(group, member)} label={t.photo} alt={member.name} />
        </Frame>
      ) : (
        <div ref={slot} className={`sticker-gap shape-${shape}`} aria-hidden="true">
          <AnimalFace animal={member.animal} size={95} feeling="asleep" />
          <div ref={sticker} className="peel" onPointerDown={down} onPointerMove={drag} onPointerUp={drop} onPointerCancel={(e) => drop(e, true)}
            onPointerEnter={(e) => { if (e.pointerType === "mouse" && !hold.current && !leaving) move(160, (at) => show(corner, folded(corner, REST + 0.12 * at))); }}
            onPointerLeave={(e) => { if (e.pointerType === "mouse" && !hold.current && !leaving) move(160, (at) => show(corner, folded(corner, REST + 0.12 * (1 - at)))); }}>
            <div ref={flat} className="peel-front" style={{ clipPath: rest.flat, "--tint": member.tint } as React.CSSProperties}><Photo slot={memberSlot(group, member)} label={t.photo} alt="" /></div>
            <div className="peel-lift"><div ref={flap} className="peel-back" style={rest.flap} /></div>
            <span className="peel-corner" />
          </div>
        </div>
      )}
      <b>{member.name}</b>
      <Button look={has ? "outline" : "pink"} aria-label={t.withName(has ? t.remove : t.collect, member.name)}
        onClick={() => { if (leaving || hold.current) return; if (!has) return collect(); feel("sad"); setFresh(false); onToggle(); }}>{has ? t.remove : t.collect}</Button>
    </div>
  );
}
