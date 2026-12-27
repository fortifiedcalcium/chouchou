// Runs after the site is built. Reads every finished page and stops the publish if a link, picture or title is missing.
import { access, readFile, readdir } from "node:fs/promises";
import { join, relative } from "node:path";
import { build } from "esbuild";

const APP = ".next/server/app/";
// Only files: Google's proof of ownership is an address that ends in .html, and its folder does too.
const files = (await readdir(APP, { recursive: true, withFileTypes: true })).filter((f) => f.isFile()).map((f) => relative(APP, join(f.parentPath, f.name))).filter((f) => f.endsWith(".html") && !f.startsWith("_"));
const pages = new Map(await Promise.all(files.map(async (f) => [`/${f.slice(0, -5)}`.replace(/^\/index$/, "/"), await readFile(APP + f, "utf8")])));
const problems = [];
const titles = new Map();
// The pages in the sitemap, from the site's own code.
const { outputFiles } = await build({ stdin: { contents: 'export { findable } from "@/lib/seo"', resolveDir: process.cwd() }, bundle: true, write: false, format: "esm", tsconfig: "tsconfig.json" });
const findable = new Set((await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString("base64")}`)).findable.map((f) => f.path));
const OTHERS = (await readdir("src/lib/i18n/words")).map((f) => f.replace(".ts", "")).filter((l) => l !== "en");
const inOther = new RegExp(`^/(${OTHERS.join("|")})(/|$)`);
const exists = new Map();
const isFile = (path) => {
  if (!exists.has(path)) exists.set(path, access(path).then(() => true, () => false));
  return exists.get(path);
};
const all = (html, pattern) => new Set([...html.matchAll(pattern)].map((m) => m[1].replaceAll("&amp;", "&")));

for (const [path, html] of pages) {
  const lang = inOther.exec(path)?.[1] ?? "en";
  const wrong = (what) => problems.push(`${path}: ${what}`);
  if (!html.includes(`<html lang="${lang}"`)) wrong(`is not marked as "${lang}"`);
  if (!/<title>[^<]+<\/title>/.test(html)) wrong("has no title");
  // What search engines read: a heading with words in it, and labels about the group or member.
  if (/<h1[\s>]/.test(html) && !/<h1[^>]*>(?:(?!<\/h1>).)*?(?:alt="[^"]+"|>[^<\s\u00a0][^<]*<|[^<>\s\u00a0]<)/s.test(html)) wrong("has an empty main heading");
  const labels = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));
  const about = path.replace(inOther, "/");
  if ((about === "/" || /^\/groups\/./.test(about)) !== (labels.length === 1)) wrong(`has ${labels.length} labels for search engines`);
  const hidden = /<meta name="robots" content="noindex/.test(html);
  const listed = findable.has(about);
  if (hidden === listed) wrong(listed ? "is in the sitemap but hidden from search engines" : "is missing from the list in src/lib/seo.ts");
  if (listed && lang === "en") {
    const title = /<title>([^<]+)<\/title>/.exec(html)?.[1];
    if (titles.has(title)) wrong(`has the same title as ${titles.get(title)}`);
    titles.set(title, path);
  }
  // The fan card page picks its heading in the browser, once it knows whose card it is.
  if (!/<h1[\s>]/.test(html) && !path !== "/admin" && path.replace(inOther, "/") !== "/fan") wrong("has no main heading");
  for (const link of all(html, /<a [^>]*?href="(\/[^"]*)"/g)) {
    const to = link.split(/[?#]/)[0].replace(/(.)\/$/, "$1");
    if (!pages.has(to)) wrong(`links to ${to}, which does not exist`);
  }
  for (const src of all(html, /<img [^>]*?src="(\/[^"]*)"/g)) {
    if (!src.startsWith("/photos/") && !(await isFile(`public${src.split("?")[0]}`))) wrong(`shows ${src}, which does not exist`);
  }
  // One search per page: a search bar, or the search button in the top menu. The workspaces of the owner and the team have no website menu, so none.
  const workspace = ["/admin", "/team"].includes(path.replace(inOther, "/"));
  const searches = (html.match(/<form [^>]*role="search"/g) ?? []).length + (html.match(/<a [^>]*search-link/g) ?? []).length;
  if (searches !== (workspace ? 0 : 1)) wrong(`has ${searches} searches instead of ${workspace ? "none" : "one"}`);
  if (workspace && /class="(site-header|bottom-menu|site-footer)/.test(html)) wrong("shows the website's menu in a workspace");
  if (path === "/admin") continue;
  const preview = /<meta property="og:image" content="https:\/\/[^/"]+(\/[^"]+)"/.exec(html)?.[1];
  if (!preview) wrong("has no preview picture");
  else if (!(await isFile(`public${preview}`))) wrong(`uses the preview ${preview}, which does not exist`);
}

// Every page has to be there in every language.
for (const path of pages.keys()) {
  if (path === "/admin" || inOther.test(path)) continue;
  for (const lang of OTHERS) if (!pages.has(path === "/" ? `/${lang}` : `/${lang}${path}`)) problems.push(`${path}: is missing in "${lang}"`);
}
for (const path of findable) if (!pages.has(path)) problems.push(`${path}: is in the sitemap but does not exist`);
if (pages.size < 100) problems.push(`Only ${pages.size} pages were found.`);

if (problems.length) {
  console.error(`\n${problems.length} problems in the finished pages:\n${problems.slice(0, 40).join("\n")}`);
  process.exit(1);
}
console.log(`Checked ${pages.size} finished pages: links, pictures, titles and languages are fine.`);
