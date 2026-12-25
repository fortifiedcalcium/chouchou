import type { PhotoSlot } from "./data";

// "IMG_Jisoo-02.jpg" becomes [img, jisoo]. Only whole words count, so "email" is not Mai.
const words = (text: string) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().split(/[^a-z]+/).filter(Boolean);

const kinds = [
  { ends: "group", names: ["group", "team", "all"] },
  { ends: "cover", names: ["cover", "album"] },
];

/** Whether a name is in the words, whole ("Jung Kook") or written as one ("jungkook"). A single letter, like V, is too easy to mistake. */
function has(said: string[], name: string) {
  const parts = words(name);
  const joined = parts.join("");
  if (joined.length < 2) return false;
  // "IN" may also be the English word, so I.N counts only when written with something between the letters.
  return said.some((_, i) => parts.every((p, k) => said[i + k] === p)) || (joined.length > 2 && said.includes(joined));
}

/** The photo space a file name clearly names, or nothing. It reads the name only and never looks at the picture. */
export function slotFromName(fileName: string, slots: PhotoSlot[]): string | undefined {
  const said = words(fileName.replace(/\.[a-z0-9]+$/i, ""));
  const found = slots.filter(({ slot, label }) => {
    const kind = kinds.find((k) => slot.startsWith(`${k.ends}-`));
    return (kind?.names ?? [label]).some((name) => has(said, name));
  });
  return found.length === 1 ? found[0].slot : undefined;
}
