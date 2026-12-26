"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { celebrate } from "@/lib/feel";
import { useWords } from "./lang";
import { Button } from "./ui";

const never = () => () => {};
const canShareFiles = () => typeof navigator.canShare === "function" && navigator.canShare({ files: [new File([""], "a.png", { type: "image/png" })] });

/** A picture drawn in the browser, with the ways to give it to someone. `draw` must stay the same function until the picture should change. `copy` adds a button for the link alone. */
export function SharePicture({ draw, width, height, label, file: name, link, copy, edge }: { draw: (paper: HTMLCanvasElement) => Promise<void>; width: number; height: number; label: string; file: string; link: () => string; copy?: boolean; edge?: string }) {
  const t = useWords();
  const canvas = useRef<HTMLCanvasElement>(null);
  const shareable = useSyncExternalStore(never, canShareFiles, () => false);
  const [note, setNote] = useState("");
  const [drawn, setDrawn] = useState<typeof draw>();
  const ready = drawn === draw;

  useEffect(() => {
    let live = true;
    const paper = document.createElement("canvas"); // Drawn aside first, so an older drawing never lands on a newer one.
    draw(paper).then(() => {
      if (!live || !canvas.current) return;
      canvas.current.width = paper.width;
      canvas.current.height = paper.height;
      canvas.current.getContext("2d")!.drawImage(paper, 0, 0);
      setDrawn(() => draw);
    }).catch(() => live && setNote(t.didNotWork));
    return () => { live = false; };
  }, [draw, t]);

  const file = async () => {
    const blob = await new Promise<Blob | null>((done) => canvas.current!.toBlob(done, "image/png"));
    if (!blob) throw new Error("No picture.");
    return new File([blob], name, { type: "image/png" });
  };
  const run = (action: (button: Element) => Promise<void>) => async (e: React.MouseEvent) => {
    const button = e.currentTarget;
    setNote("");
    try {
      await action(button);
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) setNote(t.didNotWork); // Closing the share sheet is fine.
    }
  };
  const save = run(async (button) => {
    const url = URL.createObjectURL(await file());
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    celebrate(button);
  });
  const share = run(async () => navigator.share({ files: [await file()], text: link() }));
  const copyLink = run(async (button) => { await navigator.clipboard.writeText(link()); setNote(t.linkCopied); celebrate(button); });

  return (
    <div className="fan-picture">
      <canvas style={edge ? { "--edge": edge } as React.CSSProperties : undefined} ref={canvas} width={width} height={height} role="img" aria-label={label} />
      <div className="row">
        {shareable && <Button look="pink" disabled={!ready} onClick={share}>{t.shareCard}</Button>}
        <Button look={shareable ? "surface" : "pink"} disabled={!ready} onClick={save}>{t.saveImage}</Button>
        {copy && <Button onClick={copyLink}>{t.copyLink}</Button>}
      </div>
      <p role="status" className="account-problem">{note}</p>
    </div>
  );
}
