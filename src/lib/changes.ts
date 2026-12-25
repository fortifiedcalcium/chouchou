// What a contributor wants to change, as text the owner can read anywhere, and as the crossed-out and new words.

/** `old` is empty for something new, `now` is empty for something to remove. `en` says which part, `page` in which language. */
export type Change = { en: string; page: string; old: string; now: string };
export type Piece = { kind: "same" | "old" | "new"; text: string };

const oneLine = (text: string) => text.replace(/\s+/g, " ").trim();

export const writeChange = ({ en, page, old, now }: Change) =>
  `${en} (${page} page)\n${old ? `Now: ${oneLine(old)}\nShould be: ${oneLine(now)}` : `New: ${oneLine(now)}`}`.trim();

/** Reads it back. Null when someone wrote the text by hand on the tools page. */
export function readChange(text: string): Change | null {
  const found = text.match(/^(.+) \((.+) page\)\n(?:Now: (.+)\nShould be:(.*)|New: (.+))$/);
  return found && { en: found[1], page: found[2], old: found[3] ?? "", now: (found[4] ?? found[5]).trim() };
}

// Words with their spaces apart. Chinese characters and kana have no spaces between words, so each one counts alone.
const split = (text: string) => text.match(/\s+|[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]|[^\s\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]+/gu) ?? [];

/** The same words once, the old ones that go and the new ones that come. Two very different texts are shown one after the other. */
export function compare(before: string, after: string): Piece[] {
  const a = split(oneLine(before));
  const b = split(oneLine(after));
  const whole: Piece[] = [{ kind: "old" as const, text: a.join("") }, { kind: "new" as const, text: b.join("") }].filter((p) => p.text);
  // Longest run of shared words, counted from the end.
  const best = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) best[i][j] = a[i] === b[j] ? best[i + 1][j + 1] + 1 : Math.max(best[i + 1][j], best[i][j + 1]);
  const pieces: Piece[] = [];
  let old = "", now = "", shared = 0;
  const flush = () => {
    if (old) pieces.push({ kind: "old", text: old });
    if (now) pieces.push({ kind: "new", text: now });
    old = now = "";
  };
  for (let i = 0, j = 0; i < a.length || j < b.length;) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      const last = pieces.at(-1);
      // A space between two changed words belongs to the change, so it reads as one.
      const between = !a[i].trim() && (old || now) && a[i + 1] !== b[j + 1];
      if (between) { old += a[i]; now += a[i]; }
      else {
        flush();
        if (last?.kind === "same" && last === pieces.at(-1)) last.text += a[i]; else pieces.push({ kind: "same", text: a[i] });
        shared += a[i].trim().length;
      }
      i++; j++;
    } else if (j >= b.length || (i < a.length && best[i + 1][j] >= best[i][j + 1])) old += a[i++];
    else now += b[j++];
  }
  flush();
  return shared * 3 < Math.max(before.length, after.length) ? whole : pieces;
}
