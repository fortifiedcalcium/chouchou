// Ignores accents and capitals, so "rose" finds Rosé.
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** 0 when no spelling contains what was typed, 1 when one does, 2 when one starts with it, 3 when one is exactly it. */
export const closeness = (spellings: (string | undefined)[], query: string) => {
  const q = plain(query.trim());
  return Math.max(0, ...spellings.map((name) => {
    const n = plain(name ?? "");
    return !name || !n.includes(q) ? 0 : n === q ? 3 : n.startsWith(q) ? 2 : 1;
  }));
};
