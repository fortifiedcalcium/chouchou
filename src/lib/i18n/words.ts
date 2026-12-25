import type { Lang } from "./lang";
import { en } from "./words/en";
import { ko } from "./words/ko";
import { ja } from "./words/ja";
import { fil } from "./words/fil";
import { id } from "./words/id";
import { es } from "./words/es";
import { fr } from "./words/fr";

// The words of every language together, for pages made on the server and for the checks.
// Anything that runs in the browser takes them from useWords, so a phone downloads only its own language.
export type { Words } from "./words/en";
export const words: Record<Lang, import("./words/en").Words> = { en, ko, ja, fil, id, es, fr };
