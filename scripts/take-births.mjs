// Puts the birthdays the owner accepted on the site in src/lib/births.ts, so they show everywhere: pages, countdown, calendar, cheers and greetings.
// GitHub runs it (.github/workflows/births.yml). What the site sends is checked again here: only known members and real dates get in.
import { writeFile } from "node:fs/promises";
import { readBirth } from "../src/lib/birth-rules.ts";
import { births } from "../src/lib/births.ts";
import { groups } from "../src/lib/data.ts";

const response = await fetch("https://mychouchou.pages.dev/api/births", { signal: AbortSignal.timeout(20_000) });
if (!response.ok) throw new Error(`The site answered ${response.status}.`);
const sent = await response.json();
const known = new Set(groups.flatMap((g) => g.members.map((m) => `${g.slug}/${m.slug}`)));
const next = { ...births };
for (const [about, text] of Object.entries(sent)) {
  const born = readBirth(text);
  if (known.has(about) && born) next[about] = born;
  else console.error(`Left out: ${JSON.stringify(about).slice(0, 60)}`);
}
const lines = Object.keys(next).sort().map((about) => `  ${JSON.stringify(about)}: ${JSON.stringify(next[about])},\n`).join("");
if (Object.entries(next).every(([about, born]) => births[about] === born)) console.log("Nothing new.");
else {
  await writeFile(new URL("../src/lib/births.ts", import.meta.url), `// Birthdays accepted on the site. Written by scripts/take-births.mjs, never by hand. They win over the ones in data.ts.\nexport const births: Record<string, string> = {\n${lines}};\n`);
  console.log("New birthdays are in the file.");
}
