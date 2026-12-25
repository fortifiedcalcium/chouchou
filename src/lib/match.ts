// Ignores accents and capitals, so "rose" finds Rosé.
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** True when any spelling of a name contains what was typed. */
export const matches = (spellings: (string | undefined)[], query: string) => spellings.some((name) => name && plain(name).includes(plain(query.trim())));
