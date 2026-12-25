import { NICKNAME_MAX, type NicknameProblem } from "./fan-rules";

// The nickname check. It runs only on the server, so this list is not sent to visitors.
// It is a first filter. The owner can hide anything it misses on /admin.

/** Refused wherever they appear. Japanese is in hiragana, because katakana is turned into it first. */
const ANYWHERE = [
  "fuck", "shit", "bitch", "cunt", "nigger", "nigga", "faggot", "whore", "slut", "penis", "vagina", "porn", "hentai", "hitler", "asshole", "bastard", "retard",
  "jizz", "dildo", "blowjob", "handjob", "pedophile", "molest", "rapist", "killyou", "killurself", "killyourself", "suicide",
  "putangina", "tangina", "kantot", "tarantado", "pakyu", "pokpok", "mierda", "pendejo", "cabron", "putain", "merde", "connard", "connasse", "salope", "encule", "gilipollas", "hijodeputa", "kontol", "ngentot", "bangsat",
  "씨발", "시발", "씨팔", "ㅅㅂ", "ㅆㅂ", "병신", "ㅂㅅ", "지랄", "개새끼", "새끼", "좆", "섹스", "창녀", "강간", "미친년", "미친놈", "느금마", "야동", "자살", "죽어",
  "死ね", "しね", "殺す", "ころす", "せっくす", "ちんこ", "ちんぽ", "まんこ", "れいぷ", "きちがい", "売春", "援交", "自殺", "変態",
];
/** Refused only as a word of their own, because they also sit inside harmless words. */
const WHOLE = [
  "ass", "dick", "cock", "pussy", "cum", "tits", "boobs", "boob", "horny", "milf", "wank", "twat", "kike", "spic", "chink", "coon", "fag", "pedo", "rape", "nazi", "sex", "sexy", "xxx", "kys", "nude", "nudes", "hoe",
  "anjing", "memek", "polla", "pute", "cono",
  "gago", "puta", "puke", "tite", "ulol", "bobo", "보지", "자지", "걸레", "くそ", "えろ", "ぶす",
];
/** Ways to be reached somewhere else. */
const CONTACT = ["instagram", "insta", "kakao", "telegram", "snapchat", "whatsapp", "discord", "tiktok", "wechat", "twitter", "facebook", "gmail", "hotmail", "naver", "http", "www", "dotcom", "lineid", "카톡", "카카오", "인스타", "텔레그램", "디스코드", "いんすた", "かかお", "てれぐらむ", "でぃすこーど", "らいんid"];
/** Names that could pass for the site or for an artist's own account. */
const POSING = ["chouchou", "official", "admin", "moderator", "staff", "공식", "운영자", "관리자", "公式", "運営", "管理人"];

const fold = (text: string) =>
  text.normalize("NFKC").toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC")
    .replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
const lookalikes: Record<string, string> = { 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", 8: "b", 9: "g" };

/** Returns the tidied nickname, or what is wrong with it. */
export function checkNickname(x: unknown): { nickname: string } | { problem: NicknameProblem } {
  if (typeof x !== "string" || x.length > 200) return { problem: "length" };
  const nickname = x.normalize("NFKC").replace(/\s+/g, " ").trim();
  const length = [...nickname].length;
  if (length < 2 || length > NICKNAME_MAX) return { problem: "length" };
  // Letters and numbers of any script. No @ . / : or _, which addresses and user names need, and no invisible letters.
  if (!/^[\p{L}\p{M}\p{N} '’!~♡-]+$/u.test(nickname) || !/\p{L}/u.test(nickname) || /[\u115f\u1160\u17b4\u17b5\u3164\uffa0]|\p{M}{3}/u.test(nickname)) return { problem: "letters" };

  const folded = fold(nickname);
  const words = folded.split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);
  const joined = words.join("");
  if ((joined.match(/\p{N}/gu) ?? []).length > 4) return { problem: "contact" };

  const plain = (s: string) => s.replace(/[01345789]/g, (c) => lookalikes[c]);
  // Also with stretched letters shortened, for "fuuuck".
  const spellings = [joined, plain(joined)].flatMap((s) => [s, s.replace(/(.)\1{2,}/gu, "$1$1"), s.replace(/(.)\1+/gu, "$1")]);
  const has = (list: string[]) => list.map(fold).some((bad) => spellings.some((s) => s.includes(bad)));
  if (has(CONTACT) || words.includes("ig")) return { problem: "contact" };
  const whole = new Set([...words, ...words.map(plain), ...spellings]);
  if (has(ANYWHERE) || has(POSING) || WHOLE.some((bad) => whole.has(fold(bad)))) return { problem: "other" };
  return { nickname };
}
