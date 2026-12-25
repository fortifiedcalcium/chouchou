// The Korean and Japanese letters the site uses. Shared by scripts/fonts.mjs and the checks.
import { readFile, readdir } from "node:fs/promises";

const isKorean = (c) => /[\p{Script=Hangul}]/u.test(c);
const isJapanese = (c) => /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー・々「」『』、。]/u.test(c);

/** `src` is the folder, ending in a slash. */
export async function lettersIn(src) {
  const files = (await readdir(src, { recursive: true })).filter((f) => /\.tsx?$/.test(f));
  const all = [...new Set((await Promise.all(files.map((f) => readFile(`${src}${f}`, "utf8")))).join(""))].sort();
  return { ko: all.filter(isKorean).join(""), ja: all.filter(isJapanese).join("") };
}
