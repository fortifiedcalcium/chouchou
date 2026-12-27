"use client";

import { useEffect, useRef, useState } from "react";
import { stayStill } from "@/lib/feel";
import { Button, Icon } from "./ui";

/**
 * One line of buttons or cards, the same for any number of them. What does not fit is reached by swiping, or with
 * arrows where there is a mouse. Without a label the row itself is no stop for the keyboard, only what is in it.
 * `current` is whose turn it is: the item with aria-current is brought to the middle.
 */
export function SwipeRow({ className, label, current, children }: { className: string; label?: string; current?: string; children: React.ReactNode }) {
  const row = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState({ before: false, after: false });

  useEffect(() => {
    const el = row.current!;
    const look = () => {
      const before = el.scrollLeft > 4;
      const after = el.scrollLeft < el.scrollWidth - el.clientWidth - 4;
      setMore((m) => (m.before === before && m.after === after ? m : { before, after }));
    };
    const size = new ResizeObserver(look); // Also calls once at the start.
    size.observe(el);
    el.addEventListener("scroll", look, { passive: true });
    return () => { size.disconnect(); el.removeEventListener("scroll", look); };
  }, []);

  useEffect(() => {
    const el = row.current!;
    const item = el.querySelector<HTMLElement>("[aria-current]");
    if (item) el.scrollLeft = item.offsetLeft - (el.clientWidth - item.offsetWidth) / 2;
  }, [current]);

  const move = (way: 1 | -1) => row.current?.scrollBy({ left: way * row.current.clientWidth * 0.8, behavior: stayStill() ? "auto" : "smooth" });
  // The arrows only help a mouse. With a keyboard, moving to an item already brings it into view.
  const arrow = (way: 1 | -1) => (
    <Button className={`round swipe-arrow ${way < 0 ? "is-before" : "is-after"}`} aria-hidden="true" tabIndex={-1} onClick={() => move(way)}><Icon name={way < 0 ? "left" : "right"} /></Button>
  );
  return (
    <div className={`swipe ${className}`} data-before={more.before || undefined} data-after={more.after || undefined}>
      <div ref={row} role={label ? "navigation" : undefined} aria-label={label} tabIndex={label ? undefined : -1} className="swipe-row">{children}</div>
      {more.before && arrow(-1)}
      {more.after && arrow(1)}
    </div>
  );
}
