"use client";

import { useEffect, useRef, useState } from "react";
import { readBlocks, writeBlocks, type Block, type Run } from "@/lib/rich-text";
import { useWords } from "./lang";

const TAGS = { heading: "h3", item: "li", text: "p" } as const;

/** Puts saved text into the box, made from its parts and never from HTML. */
function fill(box: HTMLElement, text: string) {
  box.replaceChildren();
  let list: HTMLElement | null = null;
  for (const { kind, runs } of readBlocks(text)) {
    const line = document.createElement(TAGS[kind]);
    for (const { text: words, bold } of runs) {
      if (!bold) { line.append(words); continue; }
      const b = document.createElement("b");
      b.append(words);
      line.append(b);
    }
    if (kind !== "item") { list = null; box.append(line); continue; }
    if (!list) { list = document.createElement("ul"); box.append(list); }
    list.append(line);
  }
  if (!box.firstChild) { const p = document.createElement("p"); p.append(document.createElement("br")); box.append(p); }
}

/** Reads the box back. Browsers build it in slightly different ways, so only headings, list lines, line ends and bold count. */
function read(box: HTMLElement): string {
  const blocks: Block[] = [];
  let runs: Run[] = [];
  let kind: Block["kind"] = "text";
  const end = () => { if (runs.length) blocks.push({ kind, runs }); runs = []; };
  const walk = (node: Node, bold: boolean) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent ?? "";
      const last = runs.at(-1);
      if (last?.bold === bold) last.text += text; else if (text) runs.push({ text, bold });
      return;
    }
    if (!(node instanceof HTMLElement)) return;
    if (node.tagName === "BR") return end();
    const own = /^H[1-6]$/.test(node.tagName) ? "heading" : node.tagName === "LI" ? "item" : /^(P|DIV|UL|OL|BLOCKQUOTE)$/.test(node.tagName) ? kind === "item" ? "item" : "text" : null;
    const weight = node.style.fontWeight;
    const strong = weight ? weight === "bold" || Number(weight) >= 600 : bold || node.tagName === "B" || node.tagName === "STRONG";
    if (!own) return node.childNodes.forEach((n) => walk(n, strong));
    const before = kind;
    end();
    kind = own;
    node.childNodes.forEach((n) => walk(n, strong));
    end();
    kind = before;
  };
  box.childNodes.forEach((n) => walk(n, false));
  end();
  return writeBlocks(blocks);
}

/** What the line with the cursor is, or null when the cursor is somewhere else. */
function here(box: HTMLElement | null) {
  const { anchorNode } = document.getSelection() ?? {};
  if (!anchorNode || !box?.contains(anchorNode)) return null;
  const inside = anchorNode instanceof Element ? anchorNode : anchorNode.parentElement;
  const heading = Boolean(inside?.closest("h3"));
  return { heading, bold: !heading && document.queryCommandState("bold"), list: Boolean(inside?.closest("li")) };
}

/** A box to write in, with headings, bold words and lists. It starts with `text` and tells `onText` about every change. Give it a new key to start over. */
export function TextEditor({ label, lang, text, most, onText }: { label: string; lang: string; text: string; most: number; onText: (text: string) => void }) {
  const t = useWords();
  const box = useRef<HTMLDivElement>(null);
  const [start] = useState(text);
  const [on, setOn] = useState({ heading: false, bold: false, list: false });
  useEffect(() => { if (box.current) fill(box.current, start); }, [start]);
  useEffect(() => {
    const look = () => { const now = here(box.current); if (now) setOn(now); };
    document.addEventListener("selectionchange", look);
    return () => document.removeEventListener("selectionchange", look);
  }, []);

  // Old, but still the one way every browser offers to change the chosen words and keep undo working.
  const run = (command: string, value?: string) => {
    box.current?.focus();
    document.execCommand("defaultParagraphSeparator", false, "p");
    document.execCommand("styleWithCSS", false, "false");
    document.execCommand(command, false, value);
    if (box.current) onText(read(box.current));
  };
  // Looks at the line as it is now: right after a new line, the buttons may still show the line before.
  const now = () => { box.current?.focus(); return here(box.current); };
  const tools = {
    heading: () => { const at = now(); if (at?.list) run("insertUnorderedList"); run("formatBlock", at?.heading ? "p" : "h3"); },
    bold: () => { if (!now()?.heading) run("bold"); },
    list: () => { if (now()?.heading) run("formatBlock", "p"); run("insertUnorderedList"); },
  };
  return (
    <div className="text-editor">
      <div role="toolbar" aria-label={label} className="text-tools">
        {(["heading", "bold", "list"] as const).map((tool) => (
          // The words stay chosen while a button is pressed.
          <button key={tool} type="button" aria-pressed={on[tool]} onMouseDown={(e) => e.preventDefault()} onClick={tools[tool]}>{t.textTools[tool]}</button>
        ))}
        {text.length > most * 0.8 && <span className={text.length > most ? "is-problem" : "muted"}>{text.length} / {most}</span>}
      </div>
      <div
        ref={box} contentEditable suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label={label} lang={lang} className="text-box rich-text"
        onInput={(e) => onText(read(e.currentTarget))}
        onFocus={() => document.execCommand("defaultParagraphSeparator", false, "p")}
        onPaste={(e) => { e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain")); }}
        onDrop={(e) => e.preventDefault()}
      />
    </div>
  );
}
