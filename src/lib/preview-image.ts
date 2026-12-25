import type { Lang } from "./i18n/lang";

// The pictures that chats and social media show with a link. They are made ahead of time by `npm run previews`.
export const PREVIEW = { width: 1200, height: 630 };

/** "/ko/groups/bts/v" and "/poll/bts" show BTS. Birthdays, stickers and poll have their own. The rest show the logo. */
export function previewImage(lang: Lang, path: string) {
  const [section, group] = path.split("/").slice(1);
  const name = group ?? (["birthdays", "stickers", "poll"].includes(section) ? section : "home");
  return `/previews/${lang}/${name}.jpg`;
}
