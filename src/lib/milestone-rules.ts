import { groups, memberId } from "./data";
import { LANGS } from "./i18n/lang";
import type { PageContent } from "./page-rules";

// Shared by the browser and the server.
export const MILESTONES = ["help", "story", "album", "albums", "languages", "everyone"] as const;
export type Milestone = (typeof MILESTONES)[number];
/** One piece of work that went on the site: a story in one language, an album, or any help with a page. */
export type Credit = { about: string; kind: "story" | "album" | "help"; item: string };
/** How many albums make an album collector. */
export const MANY_ALBUMS = 5;
/** The size of the picture of a milestone, right for a post. */
export const PICTURE = { width: 1080, height: 1350 };

/** What is new or better in a page than in the one before it. */
export function creditsFor(about: string, content: PageContent, before: PageContent | null): Credit[] {
  return [
    ...LANGS.filter((lang) => content.text[lang] && content.text[lang] !== before?.text[lang]).map((item): Credit => ({ about, kind: "story", item })),
    ...content.albums.filter((a) => !before?.albums.some((b) => b.id === a.id)).map((a): Credit => ({ about, kind: "album", item: a.id })),
  ];
}

/** The milestones someone reached for one group, in the order they are listed. Pages of its members count too. */
export function reached(credits: Credit[], slug: string): Milestone[] {
  const group = groups.find((g) => g.slug === slug);
  if (!group) return [];
  const own = credits.filter((c) => c.about === slug || c.about.startsWith(`${slug}/`));
  const stories = own.filter((c) => c.kind === "story");
  const albums = own.filter((c) => c.kind === "album").length;
  const done: Record<Milestone, boolean> = {
    help: own.length > 0,
    story: stories.length > 0,
    album: albums > 0,
    albums: albums >= MANY_ALBUMS,
    languages: stories.some((a) => stories.some((b) => b.about === a.about && b.item !== a.item)),
    everyone: group.members.every((m) => stories.some((s) => s.about === memberId(group, m))),
  };
  return MILESTONES.filter((m) => done[m]);
}

/** The badge of a contributor, by how many milestones they reached in all the groups they look after. Each one is a star. */
export const BADGES = ["bronze", "silver", "gold"] as const;
export type Badge = (typeof BADGES)[number];
export const STARS_FOR: Record<Badge, number> = { bronze: 0, silver: 3, gold: 8 };
export const starsOf = (credits: Credit[], slugs: string[]) => slugs.reduce((all, slug) => all + reached(credits, slug).length, 0);
export const badgeFor = (stars: number): Badge => BADGES.findLast((b) => stars >= STARS_FOR[b])!;
