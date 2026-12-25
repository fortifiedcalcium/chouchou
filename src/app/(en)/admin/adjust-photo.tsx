"use client";

import { useEffect, useRef, useState } from "react";
import { Frame, groupShape } from "@/components/photo";
import { Button, Icon } from "@/components/ui";
import { coverSlot, memberSlot, type Group } from "@/lib/data";
import { MAX_ZOOM, spotOf, spotStyle, START, type PhotoRow, type Spot } from "@/lib/photo-rules";

const keep = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));
const MOVES: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

/** Drag and zoom one photo inside its frame. Only its place is saved: the photo itself stays whole. */
export function AdjustPhoto({ group, label, photo, onSave, onClose }: { group: Group; label: string; photo: PhotoRow; onSave: (spot: Spot) => Promise<void>; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  const drag = useRef<{ x: number; y: number }>(undefined);
  const [spot, setSpot] = useState(() => spotOf(photo));
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState("");
  useEffect(() => box.current?.showModal(), []);

  const member = group.members.find((m) => memberSlot(group, m) === photo.slot);
  const src = `/photos/${photo.slot}/${photo.version}-1200.webp`;
  const picture = <img src={src} alt="" draggable={false} className="photo-img" style={spotStyle(spot)} />;
  const colors = member ? { tint: member.tint } : { tint: group.tint, ring: group.ring };
  const cover = photo.slot === coverSlot(group);

  /** Moves the photo by this many pixels on screen. A side with nothing hidden cannot move. */
  function move(frame: HTMLElement, dx: number, dy: number) {
    const img = frame.querySelector("img");
    if (!img?.naturalWidth) return;
    const [w, h] = [img.offsetWidth, img.offsetHeight];
    setSpot((s) => {
      const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight) * (s.zoom / 100);
      const step = (from: number, by: number, hidden: number) => (hidden < 1 ? from : keep(from - (by / hidden) * 100, 0, 100));
      return { ...s, x: step(s.x, dx, img.naturalWidth * scale - w), y: step(s.y, dy, img.naturalHeight * scale - h) };
    });
  }

  async function save() {
    setSaving(true);
    setProblem("");
    try {
      await onSave(spot);
      box.current?.close();
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "Something went wrong. Please try again.");
      setSaving(false);
    }
  }

  return (
    <dialog ref={box} className="photo-dialog" aria-labelledby="adjust-title" onClose={onClose} onCancel={(e) => { if (saving) e.preventDefault(); }}>
      <div className="photo-dialog-head">
        <h2 id="adjust-title">{group.name}, {label}</h2>
        <Button look="quiet" className="round" aria-label="Close without saving" disabled={saving} onClick={() => box.current?.close()}><Icon name="close" /></Button>
      </div>
      <div
        className="adjust-stage" role="group" tabIndex={0} aria-label="Photo. Drag it, or use the arrow keys, to move it."
        onPointerDown={(e) => { if (!e.isPrimary || saving) return; drag.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { if (!drag.current || !e.isPrimary) return; move(e.currentTarget, e.clientX - drag.current.x, e.clientY - drag.current.y); drag.current = { x: e.clientX, y: e.clientY }; }}
        onPointerUp={() => { drag.current = undefined; }} onPointerCancel={() => { drag.current = undefined; }}
        onKeyDown={(e) => { const by = MOVES[e.key]; if (by && !saving) { e.preventDefault(); move(e.currentTarget, by[0] * 8, by[1] * 8); } }}
      >
        {cover ? <div className="cover">{picture}</div> : <Frame className={member ? "frame-member" : "frame-card"} shape={member ? "tall" : groupShape(group)} {...colors}>{picture}</Frame>}
      </div>
      <p className="muted adjust-hint">Drag the photo to move it. If it will not move one way, zoom in first.</p>
      <label className="adjust-zoom">Zoom
        <input type="range" min={100} max={MAX_ZOOM} step={5} value={spot.zoom} disabled={saving} aria-valuetext={`${spot.zoom}%`} onChange={(e) => { const zoom = Number(e.target.value); setSpot((s) => ({ ...s, zoom })); }} />
        <span>{spot.zoom}%</span>
      </label>
      {!cover && (
        <div className="adjust-others">
          <p className="muted">It also looks like this</p>
          <div aria-hidden="true">
            {member
              ? <><Frame className="frame-home" shape={member.shape} {...colors}>{picture}</Frame>{member.shape !== "scallop" && <Frame className="frame-birthday" shape="scallop" {...colors}>{picture}</Frame>}</>
              : <Frame className="frame-week" shape="square" {...colors}>{picture}</Frame>}
          </div>
        </div>
      )}
      <p role="alert" className="photo-dialog-note is-problem">{problem}</p>
      <div className="adjust-end">
        <Button look="quiet" disabled={saving} onClick={() => setSpot(START)}>Start over</Button>
        <Button look="pink" disabled={saving} onClick={save}>{saving ? "Saving…" : "Save"}</Button>
      </div>
    </dialog>
  );
}
