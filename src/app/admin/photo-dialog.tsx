"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Icon } from "@/components/ui";
import { convertPhoto } from "@/lib/convert-photo";
import type { Size } from "@/lib/photo-rules";

export type ReadyPhoto = { sizes: Record<Size, Blob>; before: number };

const isLink = (text: string) => /^https?:\/\/\S+$/i.test(text.trim());
const pictureIn = (data: DataTransfer | null) => [...(data?.files ?? [])].find((f) => f.type.startsWith("image/") || /\.hei[cf]$/i.test(f.name));

/** Pick a photo from the device, a paste or a link, look at it, then save it. */
export function PhotoDialog({ label, replaces, getPicture, onSave, onClose }: {
  label: string; replaces: boolean; getPicture: (link: string) => Promise<File>; onSave: (photo: ReadyPhoto) => Promise<void>; onClose: () => void;
}) {
  const box = useRef<HTMLDialogElement>(null);
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState("");
  const [problem, setProblem] = useState("");
  const [ready, setReady] = useState<ReadyPhoto & { preview: string }>();
  const [canPaste, setCanPaste] = useState(false);

  useEffect(() => {
    box.current?.showModal();
    setCanPaste(typeof navigator.clipboard?.read === "function");
  }, []);
  const preview = ready?.preview;
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  async function run(doing: string, work: () => Promise<void>) {
    if (busy) return;
    setBusy(doing);
    setProblem("");
    try {
      await work();
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    }
    setBusy("");
  }

  async function prepare(file: File) {
    const sizes = await convertPhoto(file);
    setReady({ sizes, before: file.size, preview: URL.createObjectURL(sizes[480]) });
  }
  const useFile = (file: File) => run("Getting it ready…", () => prepare(file));
  const useLink = (text: string) => run("Getting the picture…", async () => prepare(await getPicture(text.trim())));

  function paste(e: ClipboardEvent) {
    const picture = pictureIn(e.clipboardData);
    const text = e.clipboardData?.getData("text/plain") ?? "";
    if (picture) {
      e.preventDefault();
      useFile(picture);
    } else if (isLink(text)) {
      e.preventDefault();
      setLink(text.trim());
      useLink(text);
    } else if (!ready && !(e.target instanceof HTMLInputElement)) {
      setProblem("There is no picture or link to paste. Copy one first.");
    }
  }

  // Listens on the whole page, so a paste works wherever the last click was.
  useEffect(() => {
    document.addEventListener("paste", paste);
    return () => document.removeEventListener("paste", paste);
  });

  // The button is for phones, where there is no paste shortcut.
  const pasteButton = () => run("Looking at what you copied…", async () => {
    const items = await navigator.clipboard.read().catch(() => { throw new Error("The browser did not let us paste. Use the paste shortcut, or choose a file."); });
    for (const item of items) {
      const type = item.types.find((t) => t.startsWith("image/"));
      if (type) return prepare(new File([await item.getType(type)], "pasted", { type }));
    }
    for (const item of items) {
      if (!item.types.includes("text/plain")) continue;
      const text = await (await item.getType("text/plain")).text();
      if (isLink(text)) { setLink(text.trim()); return prepare(await getPicture(text.trim())); }
    }
    throw new Error("There is no picture or link to paste. Copy one first.");
  });

  return (
    <dialog
      ref={box} className="photo-dialog" aria-labelledby="photo-dialog-title" onClose={onClose}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => { e.preventDefault(); const f = pictureIn(e.dataTransfer); if (f) useFile(f); else setProblem("That is not a picture file."); }}
    >
      <div className="photo-dialog-head">
        <h2 id="photo-dialog-title">{label}</h2>
        <Button look="quiet" className="round" aria-label="Close" onClick={() => box.current?.close()}><Icon name="close" /></Button>
      </div>
      {ready ? (
        <>
          <img src={ready.preview} alt="The photo you picked" className="photo-dialog-preview" />
          {replaces && <p className="muted">This replaces the photo that is there now.</p>}
          <div className="row">
            <Button look="pink" disabled={Boolean(busy)} onClick={() => run("Saving…", async () => { await onSave(ready); box.current?.close(); })}>Save photo</Button>
            <Button look="quiet" disabled={Boolean(busy)} onClick={() => { setReady(undefined); setProblem(""); }}>Pick another</Button>
          </div>
        </>
      ) : (
        <>
          <div className="photo-drop">
            <label className={`btn btn-pink${busy ? " is-off" : ""}`}>
              Choose a file
              <input type="file" accept="image/*,.heic,.heif" className="vh" disabled={Boolean(busy)} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) useFile(f); }} />
            </label>
            {canPaste && <Button look="quiet" disabled={Boolean(busy)} onClick={pasteButton}>Paste a picture</Button>}
            <p className="muted">You can also drop a file here, or copy a picture and press Ctrl+V (⌘V on a Mac).</p>
          </div>
          <form className="photo-link" onSubmit={(e) => { e.preventDefault(); useLink(link); }}>
            <label htmlFor="photo-link">Or paste a picture link</label>
            <div>
              <input id="photo-link" type="url" inputMode="url" autoComplete="off" required placeholder="https://" value={link} onChange={(e) => setLink(e.target.value)} />
              <Button type="submit" look="quiet" disabled={Boolean(busy)}>Get picture</Button>
            </div>
          </form>
        </>
      )}
      <p role="status" className="photo-dialog-note">{busy}</p>
      <p role="alert" className="photo-dialog-note is-problem">{problem}</p>
    </dialog>
  );
}
