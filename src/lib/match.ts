// Ignores accents and capitals, so "rose" finds Rosé.
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export const matches = (name: string, query: string) => plain(name).includes(plain(query.trim()));
