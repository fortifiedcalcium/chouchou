import { everyone, groups, groupSlot, memberHref, memberSlot, type Group, type Member } from "./data";
import { inLang, type Lang } from "./i18n/lang";
import type { Words } from "./i18n/words/en";
import { ourAccounts } from "./our-accounts";
import { photoNow } from "./photo-rules";
import { socialRows } from "./social";

// What search engines get to read: the list of pages, and labels that say what a page is about.
// Labels may hold only what the page itself shows.

export const SITE = "https://mychouchou.pages.dev";
const at = (lang: Lang, path: string) => SITE + (inLang(lang, path) === "/" ? "" : inLang(lang, path));

/** Every page worth finding, without its language, and the photo spaces on it. Personal pages and search are left out. */
export const findable: { path: string; slots: string[] }[] = [
  ...["/", "/birthdays", "/stickers", "/poll", "/about", "/apply", "/contact", "/privacy", "/terms"].map((path) => ({ path, slots: [] })),
  { path: "/groups", slots: groups.map(groupSlot) },
  ...groups.flatMap((g) => [
    { path: `/groups/${g.slug}`, slots: [] },
    { path: `/stickers/${g.slug}`, slots: [] },
    { path: `/poll/${g.slug}`, slots: [] },
  ]),
  ...everyone.map(({ group, member }) => ({ path: memberHref(group, member), slots: [memberSlot(group, member)] })),
];

const trail = (lang: Lang, steps: [name: string, path: string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: steps.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: at(lang, path) })),
});
const graph = (...items: object[]) => ({ "@context": "https://schema.org", "@graph": items });

export const siteLabels = (lang: Lang) => graph({ "@type": "WebSite", name: "Chouchou", url: at(lang, "/"), inLanguage: lang, publisher: { "@type": "Organization", name: "Chouchou", url: at("en", "/"), sameAs: ourAccounts.map((a) => a.link) } });

export const groupLabels = (lang: Lang, t: Words, g: Group) => graph(
  {
    "@type": "MusicGroup", name: g.name, description: g.about, url: at(lang, `/groups/${g.slug}`), image: SITE + photoNow(groupSlot(g)),
    member: g.members.map((m) => ({ "@type": "Person", name: m.name, url: at(lang, memberHref(g, m)) })),
  },
  trail(lang, [[t.groups, "/groups"], [g.name, `/groups/${g.slug}`]]),
);

export function memberLabels(lang: Lang, t: Words, g: Group, m: Member) {
  const two = (n: number) => String(n).padStart(2, "0");
  const accounts = socialRows(`${g.slug}/${m.slug}`).map((r) => r.link);
  return graph(
    {
      "@type": "Person", name: m.name, alternateName: m.birthName, url: at(lang, memberHref(g, m)), image: SITE + photoNow(memberSlot(g, m)),
      ...(m.born && { birthDate: `${m.born.year}-${two(m.born.month)}-${two(m.born.day)}` }),
      ...(accounts.length > 0 && { sameAs: accounts }),
      memberOf: { "@type": "MusicGroup", name: g.name, url: at(lang, `/groups/${g.slug}`) },
    },
    trail(lang, [[t.groups, "/groups"], [g.name, `/groups/${g.slug}`], [m.name, memberHref(g, m)]]),
  );
}

/** The list of pages as search engines want it. `photos` says which version of a photo is up. */
export function sitemap(langs: readonly Lang[], photos: Map<string, string>) {
  const pictures = (slots: string[]) => slots.flatMap((s) => (photos.has(s) ? [`<image:image><image:loc>${SITE}/photos/${s}/${photos.get(s)}-1200.webp</image:loc></image:image>`] : [])).join("");
  const pages = findable.flatMap(({ path, slots }) => { const shown = pictures(slots); return langs.map((l) => `<url><loc>${at(l, path)}</loc>${shown}</url>`); });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${pages.join("\n")}\n</urlset>\n`;
}
