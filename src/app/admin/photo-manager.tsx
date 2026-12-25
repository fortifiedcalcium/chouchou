"use client";

import { useState } from "react";
import { Mascot } from "@/components/mascot";
import { Bar, Button } from "@/components/ui";
import { photoSlots } from "@/lib/data";
import { convertPhoto } from "@/lib/convert-photo";
import { MAX_TOTAL, type PhotoRow } from "@/lib/photo-rules";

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

  async function upload(slot: string, file: File) {
    setBusy(slot);
    note(slot, "Making it smaller…");
    try {
      const sizes = await convertPhoto(file);
      const form = new FormData();
      form.set("slot", slot);
      for (const [size, blob] of Object.entries(sizes)) form.set(size, blob, `${size}.webp`);
      note(slot, "Uploading…");
      const saved = await send<PhotoRow>(key, "POST", "", form);
      setPhotos((p) => ({ ...p, [slot]: saved }));
      note(slot, `Saved. Before: ${readable(file.size)}. After: ${readable(saved.bytes)} for both sizes.`);
    } catch (error) {
      note(slot, message(error));
    }
    setBusy(undefined);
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
                <label className={`btn ${photo ? "btn-quiet" : "btn-pink"}${busy ? " is-off" : ""}`}>
                  {photo ? "Replace" : "Add photo"}
                  <span className="vh"> for {label}</span>
                  <input type="file" accept="image/*,.heic,.heif" className="vh" disabled={Boolean(busy)} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) upload(slot, f); }} />
                </label>
                {photo && <Button look="outline" disabled={Boolean(busy)} aria-label={`Remove photo for ${label}`} onClick={() => remove(slot)}>Remove</Button>}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
