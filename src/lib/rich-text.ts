// Text with headings, lists and bold words, saved as plain text: "## " starts a heading, "- " a list line, ** goes around bold words.
// It is always drawn from these parts, never as HTML, so nothing someone writes can run on the page.
export type Run = { text: string; bold: boolean };
export type Block = { kind: "heading" | "item" | "text"; runs: Run[] };

const runsOf = (line: string): Run[] =>
  line.split(/(\*\*[^*]+\*\*)/).filter(Boolean).map((part) => (/^\*\*[^*]+\*\*$/.test(part) ? { text: part.slice(2, -2), bold: true } : { text: part, bold: false }));

export const readBlocks = (text: string): Block[] =>
  text.split("\n").map((line) => line.trim()).filter(Boolean).map((line) =>
    line.startsWith("## ") ? { kind: "heading", runs: [{ text: line.slice(3).replaceAll("**", ""), bold: false }] }
    : line.startsWith("- ") ? { kind: "item", runs: runsOf(line.slice(2)) }
    : { kind: "text", runs: runsOf(line) });

export const writeBlocks = (blocks: Block[]) =>
  blocks.map(({ kind, runs }) => {
    // Stars and spaces at the ends of bold words would confuse the marks.
    const line = runs.map(({ text, bold }) => {
      const plain = text.replace(/\*\*+/g, "*").replace(/\s+/g, " ");
      const [, before, words, after] = /^(\s*)(.*?)(\s*)$/.exec(plain)!;
      return bold && kind !== "heading" && words ? `${before}**${words.replaceAll("*", "")}**${after}` : plain;
    }).join("").replaceAll("****", "").trim();
    return line && (kind === "heading" ? `## ${line}` : kind === "item" ? `- ${line}` : line);
  }).filter(Boolean).join("\n");

/** Only the words, for comparing two versions. */
export const plainText = (text: string) => readBlocks(text).map((b) => b.runs.map((r) => r.text).join("")).join(" ");
