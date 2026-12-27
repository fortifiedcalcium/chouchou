"use client";

import { useEffect, useRef } from "react";
import { AnimalFace } from "@/components/art";
import { useWords } from "@/components/lang";
import { Frame, Photo } from "@/components/photo";
import { Button } from "@/components/ui";
import { memberSlot, type Group, type Member } from "@/lib/data";
import { stayStill } from "@/lib/feel";
import { cornerOf, fold, folded, grab, LOOSE, REST, type Point } from "@/lib/peel";

type Shape = "circle" | "square" | "egg" | "dome";
type Hold = { x: number; y: number; size: number; from?: Point; start?: Point; to?: Point; loose?: boolean; /** A finger that may peel. Until then its swipe scrolls the page. */ held: boolean; since: number; wait?: number; /** Where the finger was a moment ago, for the tilt. */ was?: Point; still?: number };
/** A sticker in the air: a copy above the whole page, as big as its place, so it can leave the backing sheet. */
type Flight = { el: HTMLElement; size: number; /** How much smaller it was on the backing sheet. */ small: number; at: Point; big: number };

/** A finger holds a sticker this long to peel it, unless it takes the lifted corner. */
const HOLD = 160;
/** Quicker than this is someone scrolling, not peeling. */
const FLICK = 260;
/** In the hand a sticker is a little bigger than its place. */
const HAND = 1.12;
const placeId = (id: string) => `place-${id}`;
const middle = (el: Element): Point => { const box = el.getBoundingClientRect(); return [box.left + box.width / 2, box.top + box.height / 2]; };

/** One place on the album sheet, with the button that does the same as peeling and placing by hand, also for keyboards and screen readers. */
export function Place({ id, group, member, shape, on, fresh, has, onPress }: {
  id: string; group: Group; member: Member; shape: Shape; /** The sticker is on the paper. */ on: boolean; /** Stuck on just now. */ fresh: boolean; has: boolean; onPress: () => void;
}) {
  const t = useWords();
  return (
    <div className="sticker lively">
      <div id={placeId(id)} className="sticker-place">
        {on ? (
          <Frame className={fresh ? "frame-sheet is-stuck" : "frame-sheet"} shape={shape} tint={member.tint} animal={member.animal} feeling="happy">
            <Photo slot={memberSlot(group, member)} label={t.photo} alt={member.name} />
          </Frame>
        ) : <div className={`sticker-gap shape-${shape}`} aria-hidden="true"><AnimalFace animal={member.animal} size={95} feeling="asleep" /></div>}
      </div>
      <b>{member.name}</b>
      <Button look={has ? "outline" : "pink"} aria-label={t.withName(has ? t.remove : t.collect, member.name)} onClick={onPress}>{has ? t.remove : t.collect}</Button>
    </div>
  );
}

/**
 * A sticker on the backing sheet, with a lifted corner. Pull it off with the mouse, or with a finger by the corner or
 * after holding it a moment, and let go over the album:
 * it lands on its own place. Over the backing sheet it goes back. A tap peels and places it by itself.
 */
export function Waiting({ id, group, member, shape, hint, away, peelers, onLeave, onLand }: {
  id: string; group: Group; member: Member; shape: Shape; /** Lifts its corner once, to show how it works. */ hint: boolean; /** On its way to the album. */ away: boolean;
  /** Where the Collect button finds the way to peel each sticker. */ peelers: React.RefObject<Map<string, () => void>>; onLeave: () => void; onLand: () => void;
}) {
  const t = useWords();
  const sticker = useRef<HTMLDivElement>(null);
  const flat = useRef<HTMLDivElement>(null);
  const flap = useRef<HTMLDivElement>(null);
  const hold = useRef<Hold>(null);
  const flight = useRef<Flight>(null);
  const moving = useRef(0);
  const leaving = useRef(false);
  const corner = cornerOf(shape);
  const rest = fold(corner, folded(corner, REST));
  const place = () => document.getElementById(placeId(id))!;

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
  function float(at: Point, big: number) {
    const f = flight.current;
    if (!f) return;
    Object.assign(f, { at, big });
    f.el.style.translate = `${at[0] - f.size / 2}px ${at[1] - f.size / 2}px`;
    f.el.style.scale = String(big);
  }
  /** It comes loose: flat again, and it turns its picture to you from the side it was pulled to. Its place on the album shows itself. */
  function letGo([x, y]: Point) {
    const from = sticker.current!;
    const to = place();
    show(corner, corner);
    const size = to.firstElementChild!.getBoundingClientRect().width - 8; // Inside the dashed line.
    const el = from.cloneNode(true) as HTMLElement;
    el.className = `peel is-loose is-flying shape-${shape}`;
    el.style.width = el.style.height = `${size}px`;
    document.body.append(el);
    from.style.opacity = "0";
    const small = from.offsetWidth / size;
    flight.current = { el, size, small, at: [0, 0], big: small };
    float(middle(from), small);
    void el.offsetWidth; // From here on, changes of size are smooth.
    to.dataset.target = "";
    const far = Math.hypot(x, y) || 1;
    if (!stayStill()) el.firstElementChild!.animate([{ transform: `perspective(500px) rotate3d(${-y / far}, ${x / far}, 0, -82deg)`, filter: "brightness(1.35)" }, { transform: "perspective(500px) rotate3d(0, 0, 0, 0deg)", filter: "none" }], { duration: 260, easing: "cubic-bezier(0.2, 0.9, 0.3, 1.2)" });
  }
  /** Brings the place into view when it hides behind the edge or the backing sheet. */
  function reveal() {
    const to = place();
    const box = to.getBoundingClientRect();
    if (box.top < 8 || box.bottom > sticker.current!.closest(".backing")!.getBoundingClientRect().top) to.scrollIntoView({ block: "center", behavior: stayStill() ? "auto" : "smooth" });
  }
  /** Like paper in the air, it leans back against the way it moves, and light runs over it. */
  function tilt(x: number, y: number) {
    const front = flight.current?.el.firstElementChild as HTMLElement | undefined;
    if (!front || stayStill()) return;
    const most = (v: number) => Math.max(-28, Math.min(28, v));
    front.style.transform = `perspective(500px) rotateX(${most(-y)}deg) rotateY(${most(x)}deg)`;
    front.style.setProperty("--light", `${50 + most(x + y) * 1.6}%`);
  }
  function land() {
    flight.current?.el.remove();
    flight.current = null;
    delete place()?.dataset.target;
  }

  useEffect(() => () => {
    cancelAnimationFrame(moving.current);
    clearTimeout(hold.current?.still);
    clearTimeout(hold.current?.wait);
    if (flight.current) land();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!hint || stayStill()) return;
    const wait = setTimeout(() => { if (!hold.current && !leaving.current) move(1100, (at) => show(corner, folded(corner, REST + 0.24 * Math.sin(at * Math.PI)))); }, 1200);
    return () => clearTimeout(wait);
    // Once, when the sheet opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hint]);
  // Once a finger holds the sticker, the page keeps still under it. React cannot stop a scroll, so this listens by itself.
  useEffect(() => {
    const el = sticker.current!;
    const still = (e: TouchEvent) => { if (hold.current?.held && e.cancelable) e.preventDefault(); };
    el.addEventListener("touchmove", still, { passive: false });
    return () => el.removeEventListener("touchmove", still);
  }, []);
  useEffect(() => {
    const all = peelers.current;
    all.set(id, collect);
    return () => { all.delete(id); };
  });

  /** Glides over to `goal`, wherever the page scrolls meanwhile, and comes down with a slap. */
  function glide(goal: () => Element, end: number, then: () => void) {
    const { at: from, big } = flight.current!;
    flight.current!.el.classList.add("is-gliding");
    const to = middle(goal());
    let was = from;
    move(Math.min(640, 300 + Math.hypot(to[0] - from[0], to[1] - from[1]) * 0.5), (at) => {
      const [x, y] = middle(goal());
      const way = Math.min(1, at / 0.85);
      const eased = way * way * (3 - 2 * way);
      const down = Math.max(0, (at - 0.75) / 0.25) ** 2;
      const now: Point = [from[0] + (x - from[0]) * eased, from[1] + (y - from[1]) * eased];
      float(now, at < 0.3 ? big + (HAND - big) * (at / 0.3) : HAND + (end - HAND) * down);
      tilt((now[0] - was[0]) * (1 - down), (now[1] - was[1]) * (1 - down));
      was = now;
    }, then);
  }
  /** Saved at once, so leaving the page halfway loses nothing. */
  function putOn() {
    leaving.current = true;
    reveal();
    onLeave();
    glide(() => place().firstElementChild!, 1, () => { land(); onLand(); });
  }
  function putBack() {
    leaving.current = true;
    glide(() => sticker.current!, flight.current!.small, () => {
      land();
      leaving.current = false;
      if (sticker.current) sticker.current.style.opacity = "";
      move(160, (at) => show(corner, folded(corner, REST * at)));
    });
  }
  function collect() {
    if (leaving.current || hold.current) return;
    leaving.current = true;
    const el = sticker.current!;
    const row = el.closest(".swipe-row")!;
    const [box, edge] = [el.getBoundingClientRect(), row.getBoundingClientRect()];
    if (box.left < edge.left || box.right > edge.right) row.scrollLeft += box.left + box.width / 2 - edge.left - edge.width / 2;
    move(380, (at) => show(corner, folded(corner, REST + 1.1 * at * at * (3 - 2 * at))), () => { letGo([-1, -1]); putOn(); });
  }

  function down(e: React.PointerEvent) {
    if (leaving.current || e.button !== 0 || !e.isPrimary) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const mouse = e.pointerType === "mouse";
    const h: Hold = { x: e.clientX, y: e.clientY, size: e.currentTarget.getBoundingClientRect().width, held: mouse || (e.target as Element).classList.contains("peel-corner"), since: mouse ? -Infinity : e.timeStamp };
    if (!h.held) h.wait = window.setTimeout(() => { h.held = true; move(140, (at) => show(corner, folded(corner, REST + 0.14 * at))); }, HOLD);
    hold.current = h;
  }
  function drag(e: React.PointerEvent) {
    const h = hold.current;
    if (!h) return;
    const [x, y] = [e.clientX - h.x, e.clientY - h.y];
    if (h.loose) {
      float([e.clientX, e.clientY], HAND);
      const was = h.was ?? [x, y];
      tilt((x - was[0]) * 2.4, (y - was[1]) * 2.4);
      h.was = [x, y];
      clearTimeout(h.still);
      h.still = window.setTimeout(() => tilt(0, 0), 90);
      return;
    }
    // A finger that moves off before the hold is over is scrolling, however slowly.
    if (!h.held && Math.hypot(x, y) > 8) clearTimeout(h.wait);
    if (!h.held || (!h.from && Math.hypot(x, y) < 6)) return;
    cancelAnimationFrame(moving.current);
    const pull: Point = [x / h.size, y / h.size];
    if (!h.from) Object.assign(h, grab(shape, pull));
    h.to = [h.start![0] + pull[0], h.start![1] + pull[1]];
    if (Math.hypot(h.to[0] - h.from![0], h.to[1] - h.from![1]) > LOOSE) {
      h.loose = true;
      // Not at once: a quick flick only scrolls, and the page must not jump for it.
      h.wait = window.setTimeout(reveal, Math.max(0, h.since + FLICK - e.timeStamp));
      letGo([h.to[0] - h.from![0], h.to[1] - h.from![1]]);
      float([e.clientX, e.clientY], HAND);
    } else show(h.from!, h.to);
  }
  function drop(e: React.PointerEvent, stopped = false) {
    const h = hold.current;
    hold.current = null;
    if (!h) return;
    clearTimeout(h.still);
    clearTimeout(h.wait);
    if (h.loose) {
      const paper = sticker.current!.closest(".backing")!.getBoundingClientRect();
      const over = e.clientX > paper.left && e.clientX < paper.right && e.clientY > paper.top && e.clientY < paper.bottom;
      if (stopped || over || e.timeStamp - h.since < FLICK) putBack();
      else putOn();
    } else if (!h.from) {
      if (!stopped && Math.hypot(e.clientX - h.x, e.clientY - h.y) < 10) collect();
      else if (h.held) move(160, (at) => show(corner, folded(corner, REST + 0.14 * (1 - at))));
    } else {
      // Not far enough: it folds back, and the corner stands up again.
      const { from, to } = h;
      const same = from[0] === corner[0] && from[1] === corner[1];
      const end = same ? folded(corner, REST) : from;
      move(200, (at) => show(from, [to![0] + (end[0] - to![0]) * at, to![1] + (end[1] - to![1]) * at]), () => { if (!same) move(160, (at) => show(corner, folded(corner, REST * at))); });
    }
  }
  const hover = (e: React.PointerEvent, over: boolean) => {
    if (e.pointerType === "mouse" && !hold.current && !leaving.current) move(160, (at) => show(corner, folded(corner, REST + 0.12 * (over ? at : 1 - at))));
  };

  return (
    <div className={away ? "waiting is-away" : "waiting"}>
      <div className={`waiting-hole shape-${shape}`}>
        <div ref={sticker} className="peel" onContextMenu={(e) => e.preventDefault()} onPointerDown={down} onPointerMove={drag} onPointerUp={drop} onPointerCancel={(e) => drop(e, true)} onPointerEnter={(e) => hover(e, true)} onPointerLeave={(e) => hover(e, false)}>
          <div ref={flat} className="peel-front" style={{ clipPath: rest.flat, "--tint": member.tint } as React.CSSProperties}><Photo slot={memberSlot(group, member)} label={t.photo} alt="" /></div>
          <div className="peel-lift"><div ref={flap} className="peel-back" style={rest.flap} /></div>
          <span className="peel-corner" />
        </div>
      </div>
      <span>{member.name}</span>
    </div>
  );
}
