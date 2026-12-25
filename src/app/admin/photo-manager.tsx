"use client";

import { useState } from "react";
import { Mascot } from "@/components/mascot";
import { Bar, Button } from "@/components/ui";
import { photoSlots } from "@/lib/data";
import { MAX_TOTAL, type PhotoRow } from "@/lib/photo-rules";
import { PhotoDialog, type ReadyPhoto } from "./photo-dialog";

const readable = (bytes: number) => (bytes < 1e6 ? `${Math.max(1, Math.round(bytes / 1e3))} KB` : bytes < 1e9 ? `${(bytes / 1e6).toFixed(1)} MB` : `${(bytes / 1e9).toFixed(1)} GB`);

async function send<T>(key: string, method: string, query = "", body?: FormData): Promise<T> {
  const response = await fetch(`/api/admin/photos${query}`, { method, body, headers: { "x-admin-key": key } });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error ?? "Something went wrong. Please try again.");
  return data;
}
const message = (error: unknown) => (error instanceof Error ? error.message : "Something went wrong. Please try again.");

export function PhotoManager() {
  const [key, setKey] = useState("");
  const [photos, setPhotos] = useState<Record<string, PhotoRow>>();
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string>();
  const [adding, setAdding] = useState<(typeof photoSlots)[number]>();
  const [problem, setProblem] = useState("");
  const note = (slot: string, text: string) => setNotes((n) => ({ ...n, [slot]: text }));

  async function open(e: React.FormEvent) {
    e.preventDefault();
    setProblem("");
    try {
      const data = await send<{ photos: PhotoRow[] }>(key, "GET");
      setPhotos(Object.fromEntries(data.photos.map((p) => [p.slot, p])));
    } catch (error) {
      setProblem(message(error));
    }
  }

  async function save(slot: string, { sizes, before }: ReadyPhoto) {
    const form = new FormData();
    form.set("slot", slot);
    for (const [size, blob] of Object.entries(sizes)) form.set(size, blob, `${size}.webp`);
    const saved = await send<PhotoRow>(key, "POST", "", form);
    setPhotos((p) => ({ ...p, [slot]: saved }));
    note(slot, `Saved. Before: ${readable(before)}. After: ${readable(saved.bytes)} for both sizes.`);
  }

  async function getPicture(link: string) {
    const response = await fetch("/api/admin/picture", { method: "POST", headers: { "x-admin-key": key, "Content-Type": "application/json" }, body: JSON.stringify({ link }) });
    if (!response.ok) throw new Error((await response.json().catch(() => null))?.error ?? "Something went wrong. Please try again.");
    const picture = await response.blob();
    return new File([picture], "linked", { type: picture.type });
  }

  async function remove(slot: string) {
    setBusy(slot);
    try {
      await send(key, "DELETE", `?slot=${encodeURIComponent(slot)}`);
      setPhotos((p) => { const { [slot]: _, ...rest } = p ?? {}; return rest; });
      note(slot, "Removed.");
    } catch (error) {
      note(slot, message(error));
    }
    setBusy(undefined);
  }

  if (!photos) {
    return (
      <form className="empty admin-key" onSubmit={open}>
        <Mascot size={140} />
        <h1 className="title">Photos</h1>
        <label htmlFor="admin-key">Admin key</label>
        <input id="admin-key" type="password" autoComplete="current-password" required value={key} onChange={(e) => setKey(e.target.value)} />
        <p role="alert">{problem}</p>
        <Button type="submit" look="pink">Open</Button>
      </form>
    );
  }

  const used = Object.values(photos).reduce((sum, p) => sum + p.bytes, 0);
  return (
    <>
      <h1 className="title">Photos</h1>
      <p className="admin-intro">Only upload photos you are allowed to use. New photos show on the site within about a minute.</p>
      <Bar percent={(used / MAX_TOTAL) * 100} />
      <p className="muted admin-used">{readable(used)} of {readable(MAX_TOTAL)} used</p>
      <ul className="admin-list">
        {photoSlots.map(({ slot, label }) => {
          const photo = photos[slot];
          return (
            <li key={slot}>
              <div className="admin-thumb">{photo ? <img src={`/photos/${slot}/${photo.version}-480.webp`} alt="" className="photo-img" /> : "Photo"}</div>
              <div className="admin-text"><b>{label}</b><span aria-live="polite" className="muted">{notes[slot] ?? (photo ? readable(photo.bytes) : "No photo yet")}</span></div>
              <div className="row">
                <Button look={photo ? "quiet" : "pink"} disabled={Boolean(busy)} onClick={() => setAdding({ slot, label })}>{photo ? "Replace" : "Add photo"}<span className="vh"> for {label}</span></Button>
                {photo && <Button look="outline" disabled={Boolean(busy)} aria-label={`Remove photo for ${label}`} onClick={() => remove(slot)}>Remove</Button>}
              </div>
            </li>
          );
        })}
      </ul>
      {adding && (
        <PhotoDialog
          key={adding.slot} label={adding.label} replaces={Boolean(photos[adding.slot])} getPicture={getPicture}
          onSave={(photo) => save(adding.slot, photo)} onClose={() => setAdding(undefined)}
        />
      )}
    </>
  );
}
