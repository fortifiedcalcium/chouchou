import { coverSlot, everyone, groups, groupSlot, memberId, memberSlot } from "./data";
import { LANGS, type Lang } from "./i18n/lang";
import { cleanLink } from "./team-rules";

// What people can write for a group or member page. Shared by the browser and the server.
export const ALBUM_KINDS = ["album", "mini", "single", "ep", "best", "soundtrack", "other"] as const;
export type AlbumKind = (typeof ALBUM_KINDS)[number];
export type Texts = Partial<Record<Lang, string>>;
/** `photo` is the id of a new photo in a draft. Once posted, photos are found by their space instead. `cover` is the cover of a group's latest release. */
export type Album = { id: string; title: string; kind: AlbumKind; year: string; text: Texts; photo?: string };
export type PageContent = { text: Texts; source: string; photo?: string; cover?: string; albums: Album[] };
export type DraftState = "draft" | "sent" | "no";
export type Draft = { content: PageContent; note: string; state: DraftState };
/** What the editor opens. */
export type PageWork = { live: { content: PageContent; shown: boolean } | null; draft: Draft | null };
export type DraftRow = { about: string; state: DraftState };
/** What the owner sees of a contributor's finished page. */
export type SentPage = { id: string; about: string; version: string; email: string; note: string; content: PageContent; live: PageContent | null };

export const EMPTY: PageContent = { text: {}, source: "", albums: [] };
export const LIMITS = { text: 3000, albumText: 600, title: 100, albums: 40, photos: 60, note: 1000, body: 300_000 };

const PHOTO_ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
export const isPhotoId = (x: unknown): x is string => typeof x === "string" && PHOTO_ID.test(x);
const ALBUM_ID = /^[0-9a-f]{8}$/;
export const newAlbum = (): Album => ({ id: crypto.randomUUID().slice(0, 8), title: "", kind: "album", year: "", text: {} });

const mainSlots = new Map([...groups.map((g): [string, string] => [g.slug, groupSlot(g)]), ...everyone.map(({ group, member }): [string, string] => [memberId(group, member), memberSlot(group, member)])]);
export const isAbout = (x: unknown): x is string => typeof x === "string" && mainSlots.has(x);
/** The page's own photo space, the same one the page has always had. */
/** The page a photo space belongs to. */
export const aboutOfSlot = (slot: string) => [...mainSlots, ...covers].find(([, s]) => s === slot)?.[0];
export const mainSlot = (about: string) => mainSlots.get(about)!;
const covers = new Map(groups.map((g) => [g.slug, coverSlot(g)]));
/** The space for the cover of a group's latest release. Members have none. */
export const releaseSlot = (about: string) => covers.get(about);
// The page's name is part of an album's space, so nobody can reach another page's covers.
export const albumSlot = (about: string, id: string) => `album-${about.replace("/", "-")}-${id}`;
export const isAlbumSlot = (slot: string) => /^album-[a-z0-9-]+-[0-9a-f]{8}$/.test(slot);

/** Every new photo in a draft, with the space it is for. */
export const newPhotos = (about: string, content: PageContent) => [
  ...(content.photo ? [{ slot: mainSlot(about), id: content.photo }] : []),
  ...(content.cover && releaseSlot(about) ? [{ slot: releaseSlot(about)!, id: content.cover }] : []),
  ...content.albums.flatMap((a) => (a.photo ? [{ slot: albumSlot(about, a.id), id: a.photo }] : [])),
];
export const withoutPhotos = ({ text, source, albums }: PageContent): PageContent => ({ text, source, albums: albums.map(({ photo: _, ...album }) => album) });
export const isEmpty = (c: PageContent) => !c.photo && !c.cover && c.albums.length === 0 && Object.keys(c.text).length === 0;

function cleanTexts(x: unknown, most: number): Texts | null {
  if (typeof x !== "object" || x === null) return null;
  const texts: Texts = {};
  for (const lang of LANGS) {
    const text = (x as Record<string, unknown>)[lang];
    if (text === undefined) continue;
    if (typeof text !== "string" || text.length > most) return null;
    const clean = text.normalize("NFC").replace(/\r\n?/g, "\n").trim();
    if (clean) texts[lang] = clean;
  }
  return texts;
}

/** A page from someone's browser, tidied, or null when it makes no sense. Titles may still be missing in a draft. */
export function cleanPage(x: unknown): PageContent | null {
  const o = (typeof x === "object" && x !== null ? x : {}) as Record<string, unknown>;
  const text = cleanTexts(o.text, LIMITS.text);
  const source = cleanLink(o.source);
  if (!text || source === null || !Array.isArray(o.albums) || o.albums.length > LIMITS.albums || [o.photo, o.cover].some((id) => id !== undefined && !isPhotoId(id))) return null;
  const albums: Album[] = [];
  for (const a of o.albums as Record<string, unknown>[]) {
    const kind = ALBUM_KINDS.find((k) => k === a?.kind);
    const words = cleanTexts(a?.text, LIMITS.albumText);
    if (!kind || !words || typeof a.id !== "string" || !ALBUM_ID.test(a.id) || albums.some((b) => b.id === a.id)) return null;
    if (typeof a.title !== "string" || a.title.length > LIMITS.title || typeof a.year !== "string" || !/^((19|20)\d\d)?$/.test(a.year) || (a.photo !== undefined && !isPhotoId(a.photo))) return null;
    albums.push({ id: a.id, title: a.title.normalize("NFC").replace(/\s+/g, " ").trim(), kind, year: a.year, text: words, ...(a.photo ? { photo: a.photo as string } : {}) });
  }
  return { text, source, ...(o.photo ? { photo: o.photo as string } : {}), ...(o.cover ? { cover: o.cover as string } : {}), albums };
}

/** What is missing before a page can go on the site. Contributors also say where they read it, and whose photos they are. */
export function pageProblem(content: PageContent, by: "owner" | "contributor", note = ""): "empty" | "album" | "link" | "note" | null {
  if (isEmpty(content) && by === "contributor") return "empty";
  if (content.albums.some((a) => !a.title)) return "album";
  if (by === "owner") return null;
  if (!content.source && (content.albums.length > 0 || Object.keys(content.text).length > 0)) return "link";
  return (content.photo || content.cover || content.albums.some((a) => a.photo)) && note.trim().length < 10 ? "note" : null;
}
