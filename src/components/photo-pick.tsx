"use client";

import { useState } from "react";
import { convertPhoto } from "@/lib/convert-photo";
import type { Size } from "@/lib/photo-rules";
import { during } from "@/lib/waiting";
import { useWords } from "./lang";

export type PickedPhoto = Record<Size, Blob>;

/** A button to choose one photo, made small in the browser. The page around it shows the photo. */
export function PhotoPick({ onPhoto, onProblem }: { onPhoto: (photo: PickedPhoto) => void; onProblem: (problem: string) => void }) {
  const t = useWords();
  const [busy, setBusy] = useState(false);

  async function choose(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    onProblem("");
    try { onPhoto(await during(convertPhoto(file))); } catch { onProblem(t.sendBadPhoto); }
    setBusy(false);
  }
  return (
    <label className={`btn btn-quiet${busy ? " is-off" : ""}`}>
      {t.sendChoosePhoto}
      <input type="file" accept="image/*" className="vh" disabled={busy} onChange={(e) => { choose(e.target.files?.[0]); e.target.value = ""; }} />
    </label>
  );
}
