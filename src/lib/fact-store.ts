import { reply } from "./auth";
import { saveBirth } from "./birth-store";
import { BIRTHDAY, cleanAccount, FACT, LOCKED, LONGEST_FACT, MOST_EDITS, oneLine, withEdit, type FactEdit } from "./fact-edits";
import { isLang, type Lang } from "./i18n/lang";
import { words } from "./i18n/words";
import { pageItems } from "./page-details";
import { isAbout } from "./page-rules";

// Server side of the facts the owner changes. Each group has one row in the pages table, for itself and its members. Whoever calls this has checked that it is the owner.
const rowOf = (group: string) => `facts:${group}`;
const read = (env: CloudflareEnv, group: string) => env.DB.prepare("SELECT content FROM pages WHERE about = ?").bind(rowOf(group)).first<{ content: string }>();

/** The changes of one group and its members, as JSON text. */
export const factEdits = async (env: CloudflareEnv, group: string) => (await read(env, group))?.content ?? "[]";

/** Puts one change on the site, or says why not. It must start from the words that are there now. */
export async function saveEdit(env: CloudflareEnv, x: unknown): Promise<Response | null> {
  const o = (typeof x === "object" && x !== null ? x : {}) as Record<string, unknown>;
  const { about, lang, en } = o;
  if (!isAbout(about) || typeof lang !== "string" || !isLang(lang) || typeof en !== "string" || typeof o.old !== "string" || typeof o.now !== "string") return reply({ error: "That could not be saved." }, 400);
  if (en === BIRTHDAY) return saveBirth(env, about, o.now);
  if (LOCKED.includes(en)) return reply({ error: "This one is used in more places, so it cannot be changed here. Ask Claude to change it." }, 400);
  const old = oneLine(o.old);
  let now = oneLine(o.now);
  if (now.length > LONGEST_FACT) return reply({ error: "That is too long." }, 400);
  if (now && ["Instagram", "TikTok"].includes(en)) {
    const account = cleanAccount(en, now);
    if (!account) return reply({ error: `That is not an ${en} name. It looks like @name.` }, 400);
    now = account;
  }
  if (old === now) return reply({ error: "Nothing was changed." }, 400);

  const group = about.split("/")[0];
  const before = await read(env, group);
  const edits: FactEdit[] = before ? JSON.parse(before.content) : [];
  const { rows, facts } = pageItems(lang as Lang, words[lang as Lang], about, edits);
  const there = en === FACT ? (old ? facts.some((f) => oneLine(f) === old) : !facts.some((f) => oneLine(f) === now)) : rows.some((r) => r.en === en && oneLine(r.value ?? "") === old);
  if (!there) return reply({ error: "This was changed in the meantime. Open the page again to see what it says now." }, 409);
  const next = withEdit(edits, { about, en, lang: lang as Lang, old, now });
  if (next.length > MOST_EDITS) return reply({ error: "This group has too many changes. Ask Claude to put them in the site's files." }, 409);
  const content = JSON.stringify(next);
  // Only when nobody else changed it since it was read.
  const { meta } = before
    ? await env.DB.prepare("UPDATE pages SET content = ?, posted_at = unixepoch() WHERE about = ? AND content = ?").bind(content, rowOf(group), before.content).run()
    : await env.DB.prepare("INSERT INTO pages (about, content) VALUES (?, ?) ON CONFLICT DO NOTHING").bind(rowOf(group), content).run();
  return meta.changes ? null : reply({ error: "Something else was saved at the same moment. Please try again." }, 409);
}
