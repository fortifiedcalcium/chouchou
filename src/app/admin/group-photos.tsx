"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Icon } from "@/components/ui";
import { convertPhoto } from "@/lib/convert-photo";
import type { PhotoSlot } from "@/lib/data";
import { slotFromName } from "@/lib/match-photo";
import { readable, type Size } from "@/lib/photo-rules";

export type ReadyPhoto = { sizes: Record<Size, Blob>; before: number };
type Pick = { id: number; name: string; slot: string; ready?: ReadyPhoto & { preview: string }; problem?: string };

const linksIn = (text: string) => {
  const parts = text.trim().split(/\s+/);
  return parts.every((p) => /^https?:\/\//i.test(p)) ? parts : [];
};
const picturesIn = (data: DataTransfer | null) => [...(data?.files ?? [])].filter((f) => f.type.startsWith("image/") || /\.hei[cf]$/i.test(f.name));
const say = (error: unknown) => (error instanceof Error ? error.message : "Something went wrong. Please try again.");
const NOTHING_COPIED = "There is no picture or link to paste. Copy one first.";

function nameOfLink(link: string) {
  try {
    return decodeURIComponent(new URL(link).pathname.split("/").pop() ?? "");
  } catch {
    return link;
  }
}

/** Add many photos for one group, say who each one is, and save them together. `first` is the space that was tapped. */
export function GroupPhotos({ title, slots, first, taken, getPicture, onSave, onClose }: {
  title: string; slots: PhotoSlot[]; first?: string; taken: (slot: string) => boolean;
  getPicture: (link: string) => Promise<File>; onSave: (slot: string, photo: ReadyPhoto) => Promise<void>; onClose: () => void;
}) {
  const box = useRef<HTMLDialogElement>(null);
  const nextId = useRef(0);
  const line = useRef<Promise<void>>(Promise.resolve());
  const previews = useRef<string[]>([]);
  const wanted = useRef(first);
  const [picks, setPicks] = useState<Pick[]>([]);
  const [link, setLink] = useState("");
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState("");
  const [canPaste, setCanPaste] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    box.current?.showModal();
    setCanPaste(typeof navigator.clipboard?.read === "function");
    const made = previews.current;
    return () => made.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const change = (id: number, to: Partial<Pick>) => setPicks((all) => all.map((p) => (p.id === id ? { ...p, ...to } : p)));

  function add(sources: { name: string; get: () => Promise<File> }[]) {
    if (saving) return;
    setNote("");
    setLeaving(false);
    const fresh = sources.map(({ name, get }) => {
      const slot = wanted.current ?? slotFromName(name, slots) ?? "";
      wanted.current = undefined;
      return { id: nextId.current++, name, slot, get };
    });
    // A space takes one photo. If two photos fit the same one, the first keeps it.
    setPicks((all) => fresh.reduce<Pick[]>((list, { get: _, ...p }) => [...list, list.some((x) => x.slot === p.slot) ? { ...p, slot: "" } : p], all));
    // One at a time, because shrinking many large photos together can fill a phone's memory.
    for (const { id, get } of fresh) {
      line.current = line.current.then(async () => {
        try {
          const file = await get();
          const sizes = await convertPhoto(file);
          const preview = URL.createObjectURL(sizes[480]);
          previews.current.push(preview);
          change(id, { ready: { sizes, before: file.size, preview } });
        } catch (error) {
          change(id, { problem: say(error) });
        }
      });
    }
  }
  const addFiles = (files: File[]) => add(files.map((file) => ({ name: file.name, get: async () => file })));
  const addLinks = (links: string[]) => add(links.map((l) => ({ name: nameOfLink(l), get: () => getPicture(l) })));

  // Listens on the whole page, so a paste works wherever the last click was.
  useEffect(() => {
    const paste = (e: ClipboardEvent) => {
      const pictures = picturesIn(e.clipboardData);
      const links = linksIn(e.clipboardData?.getData("text/plain") ?? "");
      if (pictures.length) addFiles(pictures);
      else if (links.length) addLinks(links);
      else {
        if (!(e.target instanceof HTMLInputElement)) setNote(NOTHING_COPIED);
        return;
      }
      e.preventDefault();
    };
    document.addEventListener("paste", paste);
    return () => document.removeEventListener("paste", paste);
  });

  // The button is for phones, where there is no paste shortcut.
  async function pasteButton() {
    try {
      const items = await navigator.clipboard.read();
      const files: File[] = [];
      for (const item of items) {
        const type = item.types.find((t) => t.startsWith("image/"));
        if (type) files.push(new File([await item.getType(type)], "Pasted picture", { type }));
      }
      if (files.length) return addFiles(files);
      const text = items.find((i) => i.types.includes("text/plain"));
      const links = text ? linksIn(await (await text.getType("text/plain")).text()) : [];
      if (links.length) addLinks(links);
      else setNote(NOTHING_COPIED);
    } catch {
      setNote("The browser did not let us paste. Use the paste shortcut, or choose files.");
    }
  }

  /** Giving a space to one photo takes it from any other. */
  const place = (id: number, slot: string) => setPicks((all) => all.map((p) => (p.id === id ? { ...p, slot } : slot && p.slot === slot ? { ...p, slot: "" } : p)));

  const placed = picks.filter((p) => p.ready && p.slot);
  const working = picks.some((p) => !p.ready && !p.problem);

  async function save() {
    setSaving(true);
    setNote("");
    let left = picks.length;
    for (const { id, slot, ready } of placed) {
      change(id, { problem: undefined });
      try {
        await onSave(slot, ready!);
        setPicks((all) => all.filter((p) => p.id !== id));
        left -= 1;
      } catch (error) {
        change(id, { problem: say(error) });
      }
    }
    setSaving(false);
    if (left === 0) box.current?.close();
    else setNote(placed.length > 0 ? "The photos still here are not saved yet." : "");
  }

  function close() {
    if (saving) return;
    if (picks.length && !leaving) {
      setLeaving(true);
      setNote("These photos are not saved yet. Close again to leave without them.");
    } else box.current?.close();
  }

  return (
    <dialog
      ref={box} className="photo-dialog" aria-labelledby="photo-dialog-title" onClose={onClose}
      onCancel={(e) => { if (e.target === box.current) { e.preventDefault(); close(); } }}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => { e.preventDefault(); const files = picturesIn(e.dataTransfer); if (files.length) addFiles(files); else setNote("Those are not picture files."); }}
    >
      <div className="photo-dialog-head">
        <h2 id="photo-dialog-title">{title} photos</h2>
        <Button look="quiet" className="round" aria-label="Close" onClick={close}><Icon name="close" /></Button>
      </div>
      <div className="photo-drop">
        <label className={`btn btn-pink${saving ? " is-off" : ""}`}>
          Choose photos
          <input type="file" multiple accept="image/*,.heic,.heif" className="vh" disabled={saving} onChange={(e) => { const files = [...(e.target.files ?? [])]; e.target.value = ""; if (files.length) addFiles(files); }} />
        </label>
        {canPaste && <Button look="quiet" disabled={saving} onClick={pasteButton}>Paste a picture</Button>}
        <p className="muted">Pick as many as you like, drop them here, or paste them. A file named after a member, like {slots[1].label.toLowerCase()}.jpg, finds its own place.</p>
      </div>
      <form className="photo-link" onSubmit={(e) => { e.preventDefault(); if (link.trim()) { addLinks([link.trim()]); setLink(""); } }}>
        <label htmlFor="photo-link">Or paste a picture link</label>
        <div>
          <input id="photo-link" type="url" autoComplete="off" required placeholder="https://" value={link} onChange={(e) => setLink(e.target.value)} />
          <Button type="submit" look="quiet" disabled={saving}>Get picture</Button>
        </div>
      </form>
      {picks.length > 0 && (
        <ul className="photo-picks">
          {picks.map((p) => (
            <li key={p.id}>
              <div className="admin-thumb">{p.ready ? <img src={p.ready.preview} alt="" className="photo-img" /> : p.problem ? "Oops" : "Wait…"}</div>
              <div className="photo-pick">
                {(p.ready || !p.problem) && (
                  <select aria-label={`Who or what is ${p.name}?`} value={p.slot} disabled={saving} onChange={(e) => place(p.id, e.target.value)}>
                    <option value="">Where does this go?</option>
                    {slots.map(({ slot, label }) => <option key={slot} value={slot}>{label}{taken(slot) ? " (replaces the photo there)" : ""}</option>)}
                  </select>
                )}
                <span className="muted">{p.name}{p.ready && `, ${readable(p.ready.before)}, now ${readable(p.ready.sizes[1200].size + p.ready.sizes[480].size)}`}</span>
                {p.problem && <span role="alert" className="is-problem">{p.problem}</span>}
              </div>
              <Button look="quiet" className="round" aria-label={`Leave out ${p.name}`} disabled={saving} onClick={() => setPicks((all) => all.filter((x) => x.id !== p.id))}><Icon name="close" /></Button>
            </li>
          ))}
        </ul>
      )}
      <p role="status" className="photo-dialog-note is-problem">{note}</p>
      {picks.length > 0 && (
        <div className="photo-save">
          <Button look="pink" className="wide" disabled={saving || working || placed.length === 0} onClick={save}>
            {saving ? "Saving…" : working ? "Getting them ready…" : placed.length === 0 ? "Choose where they go" : `Save ${placed.length} ${placed.length === 1 ? "photo" : "photos"}`}
          </Button>
        </div>
      )}
    </dialog>
  );
}
