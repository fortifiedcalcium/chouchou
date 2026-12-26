"use client";

import { useEffect, useMemo, useState } from "react";
import { convertPhoto } from "@/lib/convert-photo";
import type { Size } from "@/lib/photo-rules";
import { during } from "@/lib/waiting";
import { useWords } from "./lang";

export type PickedPhoto = Record<Size, Blob>;

/** Choose one photo and see it. It is made small in the browser. With `change`, the page shows the photo itself. */
export function PhotoPick({ photo, change, onPhoto, onProblem }: { photo?: PickedPhoto; change?: boolean; onPhoto: (photo: PickedPhoto) => void; onProblem: (problem: string) => void }) {
  const t = useWords();
  const [busy, setBusy] = useState(false);
  const preview = useMemo(() => photo && URL.createObjectURL(photo[480]), [photo]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  async function choose(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    onProblem("");
    try { onPhoto(await during(convertPhoto(file))); } catch { onProblem(t.sendBadPhoto); }
    setBusy(false);
  }
  return (
    <div className={change ? undefined : "photo-drop"}>
      {preview && <img src={preview} alt="" className="team-photo" />}
      <label className={`btn btn-quiet${busy ? " is-off" : ""}`}>
        {photo ? t.sendOtherPhoto : t.sendChoosePhoto}
        <input type="file" accept="image/*" className="vh" disabled={busy} onChange={(e) => { choose(e.target.files?.[0]); e.target.value = ""; }} />
      </label>
    </div>
  );
}
