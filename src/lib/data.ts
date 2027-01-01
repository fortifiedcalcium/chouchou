import type { Animal } from "@/components/art";
// With .ts, because the scripts for GitHub read this file without the site around it.
import { signOf } from "./birth-rules.ts";
import { births } from "./births.ts";

// Groups and members. To add a group, copy one below: its page, stickers, poll, birthdays and photo spaces follow.
// Leave out anything that is not known. Never guess a fact.

export type Shape = "circle" | "square" | "scallop" | "pill";

export type Born = { year: number; month: number; day: number };

export type Member = {
  slug: string;
  name: string;
  animal: Animal;
  shape: Shape;
  tint: string;
  birthName: string;
  positions: string[];
  /** Left out while nobody official has said it. The birthday pages then leave the member out. */
  born?: Born;
  zodiac?: string;
  /** Where the member was born, if that is known. */
  country?: string;
  label?: string;
  solo?: string;
};

/** The countries groups are from. A new one needs a flag in group-from.tsx and its name in names.ts and values.ts. */
export type GroupCountry = "South Korea" | "Philippines";

export type Group = {
  slug: string;
  name: string;
  ring: string;
  tint: string;
  about: string;
  agency: string;
  /** Where the group works from. Its members can come from anywhere: their own nationality is on their page. */
  country: GroupCountry;
  release: { title: string; detail: string };
  members: Member[];
  /** The page the facts came from. The site it is on asks for a link. */
  source?: string;
};

// Members take turns with these, so every group looks like the design.
const looks: Pick<Member, "animal" | "shape" | "tint">[] = [
  { animal: "bunny", shape: "circle", tint: "var(--tint-pink)" },
  { animal: "bear", shape: "square", tint: "var(--tint-gray)" },
  { animal: "cat", shape: "scallop", tint: "var(--tint-rose)" },
  { animal: "chick", shape: "pill", tint: "var(--tint-cream)" },
];

type Facts = Pick<Member, "birthName" | "positions" | "zodiac" | "country" | "label" | "solo"> & { slug?: string; born?: string };

/** Members by name. `born` is year-month-day, or left out if it is not known. */
const crew = (facts: Record<string, Facts>): Member[] =>
  Object.entries(facts).map(([name, { slug = name.toLowerCase(), born, ...rest }], i) => {
    const [year, month, day] = born?.split("-").map(Number) ?? [];
    return { slug, name, ...looks[i % looks.length], ...rest, ...(born && { born: { year, month, day } }) };
  });

const korea = "South Korea";

const listed: Group[] = [
  {
    slug: "blackpink", name: "BLACKPINK", ring: "var(--pink)", tint: "var(--tint-pink)",
    about: "Four members, debuted on August 8, 2016. Their fans are called BLINK.",
    agency: "YG Entertainment", country: korea, release: { title: "Deadline", detail: "Mini-album, 2026" }, source: "https://kprofiles.com/black-pink-members-profile/",
    members: crew({
      Jisoo: { birthName: "Kim Ji-soo", positions: ["Lead vocalist", "visual"], born: "1995-1-3", zodiac: "Capricorn", country: korea, label: "BLISSOO", solo: "Amortage" },
      Jennie: { birthName: "Kim Jennie", positions: ["Main rapper"], born: "1996-1-16", zodiac: "Capricorn", country: korea, label: "ODD ATELIER", solo: "Ruby" },
      Rosé: { slug: "rose", birthName: "Park Chae-young", positions: ["Main vocalist", "lead dancer"], born: "1997-2-11", zodiac: "Aquarius", country: "New Zealand", label: "THEBLACKLABEL", solo: "rosie" },
      Lisa: { birthName: "Lalisa Manobal", positions: ["Main dancer", "lead rapper"], born: "1997-3-27", zodiac: "Aries", country: "Thailand", label: "LLOUD", solo: "Alter Ego" },
    }),
  },
  {
    slug: "izna", name: "IZNA", ring: "var(--ring-blue)", tint: "var(--tint-blue)",
    about: "Six members, debuted on November 25, 2024. Their fans are called naya.",
    agency: "WAKEONE Entertainment", country: korea, release: { title: "IWALY (Remain in Love)", detail: "Digital single, 2026" }, source: "https://kprofiles.com/izna-members-profile/",
    members: crew({
      Mai: { birthName: "Tomioka Mai", positions: ["Visual"], born: "2004-10-28", zodiac: "Scorpio", country: "Japan" },
      Jeemin: { birthName: "Bang Jee-min", positions: ["Visual", "center"], born: "2005-5-8", zodiac: "Taurus", country: korea },
      Koko: { birthName: "Narai Koko", positions: ["Main dancer"], born: "2006-11-14", zodiac: "Scorpio", country: "Japan" },
      Sarang: { birthName: "Ryu Sa-rang", positions: [], born: "2007-4-18", zodiac: "Aries", country: korea },
      Jungeun: { birthName: "Choi Jung-eun", positions: ["Main vocalist"], born: "2007-8-4", zodiac: "Leo", country: korea },
      Saebi: { birthName: "Jeong Sae-bi", positions: ["Visual", "youngest member"], born: "2008-1-22", zodiac: "Aquarius", country: korea },
    }),
  },
  {
    slug: "twice", name: "TWICE", ring: "var(--ring-orange)", tint: "var(--tint-orange)",
    about: "Nine members, debuted on October 20, 2015. Their fans are called ONCE.",
    agency: "JYP Entertainment", country: korea, release: { title: "#BEST 2015-2025", detail: "Best album, 2026" }, source: "https://kprofiles.com/twice-members-profile/",
    members: crew({
      Jihyo: { birthName: "Park Ji-soo", positions: ["Leader", "main vocalist"], born: "1997-2-1", zodiac: "Aquarius", country: korea, solo: "ZONE" },
      Nayeon: { birthName: "Im Na-yeon", positions: ["Lead vocalist", "lead dancer", "center"], born: "1995-9-22", zodiac: "Virgo", country: korea, solo: "Kimagure Romantic" },
      Jeongyeon: { birthName: "Yoo Kyung-wan", positions: ["Lead vocalist"], born: "1996-11-1", zodiac: "Scorpio", country: korea, solo: "O Christmas Tree" },
      Momo: { birthName: "Hirai Momo", positions: ["Main dancer", "sub-vocalist", "sub-rapper"], born: "1996-11-9", zodiac: "Scorpio", country: "Japan" },
      Sana: { birthName: "Minatozaki Sana", positions: ["Sub-vocalist"], born: "1996-12-29", zodiac: "Capricorn", country: "Japan", solo: "Sotsugyou" },
      Mina: { birthName: "Myoui Mina", positions: ["Main dancer", "sub-vocalist"], born: "1997-3-24", zodiac: "Aries", country: "United States" },
      Dahyun: { birthName: "Kim Da-hyun", positions: ["Lead rapper", "sub-vocalist"], born: "1998-5-28", zodiac: "Gemini", country: korea },
      Chaeyoung: { birthName: "Son Chae-young", positions: ["Main rapper", "sub-vocalist"], born: "1999-4-23", zodiac: "Taurus", country: korea, solo: "LIL FANTASY vol.1" },
      Tzuyu: { birthName: "Chou Tzuyu", positions: ["Lead dancer", "sub-vocalist", "visual", "youngest member"], born: "1999-6-14", zodiac: "Gemini", country: "Taiwan", solo: "abouTZU" },
    }),
  },
  {
    slug: "aespa", name: "aespa", ring: "var(--ring-purple)", tint: "var(--tint-purple)",
    about: "Four members, debuted on November 17, 2020. Their fans are called MY.",
    agency: "SM Entertainment", country: korea, release: { title: "KISS N TELL", detail: "Japanese mini-album, 2026" }, source: "https://kprofiles.com/aespa-profile/",
    members: crew({
      Karina: { birthName: "Yu Ji-min", positions: ["Leader", "main dancer", "lead rapper", "sub-vocalist", "visual", "center"], born: "2000-4-11", zodiac: "Aries", country: korea, solo: "16 Bit" },
      Giselle: { birthName: "Uchinaga Aeri", positions: ["Main rapper", "sub-vocalist"], born: "2000-10-30", zodiac: "Scorpio", country: korea, solo: "BYEB4HELLO" },
      Winter: { birthName: "Kim Min-jeong", positions: ["Main vocalist", "lead dancer", "visual"], born: "2001-1-1", zodiac: "Capricorn", country: korea, solo: "Saddle Up" },
      Ningning: { birthName: "Ning Yizhuo", positions: ["Main vocalist", "youngest member"], born: "2002-10-23", zodiac: "Libra", country: "China", solo: "I Love You But I Gotta Let You Go" },
    }),
  },
  {
    slug: "ive", name: "IVE", ring: "var(--ring-yellow)", tint: "var(--tint-yellow)",
    about: "Six members, debuted on December 1, 2021. Their fans are called DIVE.",
    agency: "Starship Entertainment", country: korea, release: { title: "Looks Can Kill", detail: "EP, 2026" }, source: "https://kprofiles.com/ive-members-profile/",
    members: crew({
      Yujin: { birthName: "An Yu-jin", positions: ["Leader", "main vocalist", "main dancer"], born: "2003-9-1", zodiac: "Virgo", country: korea },
      Gaeul: { birthName: "Kim Ga-eul", positions: ["Main dancer", "lead rapper", "sub-vocalist"], born: "2002-9-24", zodiac: "Libra", country: korea },
      Rei: { birthName: "Naoi Rei", positions: ["Main rapper", "sub-vocalist"], born: "2004-2-3", zodiac: "Aquarius", country: "Japan" },
      Wonyoung: { birthName: "Jang Won-young", positions: ["Vocalist", "dancer", "visual"], born: "2004-8-31", zodiac: "Virgo", country: korea },
      Liz: { birthName: "Kim Ji-won", positions: ["Main vocalist"], born: "2004-11-21", zodiac: "Scorpio", country: korea },
      Leeseo: { birthName: "Lee Hyun-seo", positions: ["Lead dancer", "sub-vocalist", "visual", "youngest member"], born: "2007-2-21", zodiac: "Pisces", country: korea },
    }),
  },
  {
    slug: "babymonster", name: "BABYMONSTER", ring: "var(--ring-red)", tint: "var(--tint-red)",
    about: "Seven members, debuted on November 27, 2023. Their fans are called MONSTIEZ.",
    agency: "YG Entertainment", country: korea, release: { title: "DESERVE", detail: "Digital single, 2026" }, source: "https://kprofiles.com/babymonster-members-profile/",
    members: crew({
      Ruka: { birthName: "Kawai Ruka", positions: ["Main dancer", "main rapper"], born: "2002-3-20", zodiac: "Pisces", country: "Japan" },
      Pharita: { birthName: "Pharita Boonpakdeethaveeyod", positions: ["Vocalist"], born: "2005-8-26", zodiac: "Virgo", country: "Thailand" },
      Asa: { birthName: "Enami Asa", positions: ["Main rapper", "vocalist", "dancer"], born: "2006-4-17", zodiac: "Aries", country: "Japan" },
      Ahyeon: { birthName: "Jung Ahyeon", positions: ["Main vocalist", "rapper", "dancer", "visual", "center"], born: "2007-4-11", zodiac: "Aries", country: korea },
      Rami: { birthName: "Shin Haram", positions: ["Main vocalist"], born: "2007-10-17", zodiac: "Libra", country: korea },
      Rora: { birthName: "Lee Dain", positions: ["Lead vocalist", "visual"], born: "2008-8-14", zodiac: "Leo", country: korea },
      Chiquita: { birthName: "Riracha Phondechaphiphat", positions: ["Vocalist", "dancer", "rapper", "youngest member"], born: "2009-2-17", zodiac: "Aquarius", country: "Thailand" },
    }),
  },
  {
    slug: "illit", name: "ILLIT", ring: "var(--ring-mint)", tint: "var(--tint-mint)",
    about: "Five members, debuted on March 25, 2024. Their fans are called GLLIT.",
    agency: "BELIFT LAB", country: korea, release: { title: "BREAK EVEN", detail: "Mini-album, 2026" }, source: "https://kprofiles.com/illit-members-profile/",
    members: crew({
      Yunah: { birthName: "Roh Yun-ah", positions: [], born: "2004-1-15", zodiac: "Capricorn", country: korea },
      Minju: { birthName: "Park Min-ju", positions: [], born: "2004-5-11", zodiac: "Taurus", country: korea },
      Moka: { birthName: "Sakai Moka", positions: [], born: "2004-10-8", zodiac: "Libra", country: "Japan" },
      Wonhee: { birthName: "Lee Won-hee", positions: [], born: "2007-6-26", zodiac: "Cancer", country: korea },
      Iroha: { birthName: "Hokazono Iroha", positions: ["Youngest member"], born: "2008-2-4", zodiac: "Aquarius", country: "Japan" },
    }),
  },
  {
    slug: "le-sserafim", name: "LE SSERAFIM", ring: "var(--ring-silver)", tint: "var(--tint-silver)",
    about: "Five members, debuted on May 2, 2022. Their fans are called FEARNOT.",
    agency: "Source Music", country: korea, release: { title: "Made My Night", detail: "Single album, 2026" }, source: "https://kprofiles.com/le-sserafim-members-profile/",
    members: crew({
      Chaewon: { birthName: "Kim Chae-won", positions: ["Leader", "vocalist", "dancer"], born: "2000-8-1", zodiac: "Leo", country: korea },
      Sakura: { birthName: "Miyawaki Sakura", positions: ["Vocalist", "rapper", "dancer"], born: "1998-3-19", zodiac: "Pisces", country: "Japan" },
      Yunjin: { birthName: "Huh Yun-jin", positions: ["Vocalist", "rapper"], born: "2001-10-8", zodiac: "Libra", country: korea },
      Kazuha: { birthName: "Nakamura Kazuha", positions: ["Sub-vocalist", "rapper", "dancer"], born: "2003-8-9", zodiac: "Leo", country: "Japan" },
      Eunchae: { birthName: "Hong Eun-chae", positions: ["Vocalist", "lead dancer", "youngest member"], born: "2006-11-10", zodiac: "Scorpio", country: korea },
    }),
  },
  {
    // Kprofiles and 1Z Entertainment's page have no birthdays or birthplaces (2026-12-26). The birthdays are the owner's, from posts on X; they fit the star signs fans list, and Lei's fits the group's own greeting. The fans' name is from GMA News and Billboard Philippines.
    slug: "xonara", name: "XONARA", ring: "var(--ring-clay)", tint: "var(--tint-clay)",
    about: "Seven members, debuted on May 15, 2026. Their fans are called XORA.",
    agency: "1Z Entertainment", country: "Philippines", release: { title: "IMPERFECT", detail: "Digital single, 2026" }, source: "https://kprofiles.com/xonara-members-profile/",
    members: crew({
      Eurekah: { birthName: "Eurekah Jasmine Lope", positions: ["Leader", "main rapper", "lead dancer"], born: "2004-12-4", zodiac: "Sagittarius" },
      Namie: { birthName: "Raniella Baconawa", positions: ["Main vocalist"], born: "2006-2-20", zodiac: "Pisces" },
      Megumi: { birthName: "Megumi Kate Ishii", positions: ["Main dancer", "sub-vocalist", "sub-rapper"], born: "2006-4-14", zodiac: "Aries" },
      Ella: { birthName: "Jania Mikaella Jao", positions: ["Visual", "lead vocalist"], born: "2005-10-30", zodiac: "Scorpio" },
      Dominique: { birthName: "Fionnah Dominique Pepino", positions: ["Lead vocalist"], born: "2005-6-13", zodiac: "Gemini" },
      Tin: { birthName: "Christine Rose Aragoncillo", positions: ["Lead rapper", "lead dancer"], born: "2003-11-24", zodiac: "Sagittarius" },
      Lei: { birthName: "Aleisha Therese Leopoldo", positions: ["Lead dancer", "lead rapper"], born: "2007-5-25", zodiac: "Gemini" },
    }),
  },
  {
    slug: "rescene", name: "RESCENE", ring: "var(--ring-sky)", tint: "var(--tint-sky)",
    about: "Five members, debuted on March 26, 2024. Their fans are called REMINE.",
    agency: "THE MUZE Entertainment", country: korea, release: { title: "PULSE", detail: "Mini-album, 2026" }, source: "https://kprofiles.com/rescene-members-profile/",
    members: crew({
      Woni: { birthName: "Jeong Woni", positions: ["Leader"], born: "2004-5-25", zodiac: "Gemini", country: korea },
      Liv: { birthName: "Jin Kyung-eun", positions: [], born: "2006-10-11", zodiac: "Libra", country: korea },
      Minami: { birthName: "Ito Minami", positions: [], born: "2006-11-29", zodiac: "Sagittarius", country: "Japan" },
      May: { birthName: "Lee Ye-vin", positions: [], born: "2008-8-19", zodiac: "Leo", country: korea },
      Zena: { birthName: "Kim Ga-young", positions: ["Visual", "center", "youngest member"], born: "2008-11-27", zodiac: "Sagittarius", country: korea },
    }),
  },
  {
    slug: "bini", name: "BINI", ring: "var(--ring-leaf)", tint: "var(--tint-leaf)",
    about: "Eight members, debuted on June 11, 2021. Their fans are called BLOOM.",
    agency: "Star Magic", country: "Philippines", release: { title: "Signals", detail: "EP, 2026" }, source: "https://kprofiles.com/bini-members-profile/",
    members: crew({
      Jhoanna: { birthName: "Jhoanna Christine Robles", positions: ["Leader", "lead vocalist", "lead rapper"], born: "2004-1-26", zodiac: "Aquarius", country: "Philippines" },
      Aiah: { birthName: "Maraiah Queen Arceta", positions: ["Main rapper", "sub-vocalist", "visual"], born: "2001-1-27", zodiac: "Aquarius", country: "Philippines" },
      Colet: { birthName: "Nicolette Vergara", positions: ["Main vocalist", "lead dancer", "lead rapper"], born: "2001-9-14", zodiac: "Virgo", country: "Philippines" },
      Maloi: { birthName: "Mary Loi Yves Ricalde", positions: ["Main vocalist"], born: "2002-5-27", zodiac: "Gemini", country: "Philippines" },
      Gwen: { birthName: "Gweneth Apuli", positions: ["Lead vocalist", "lead rapper"], born: "2003-6-19", zodiac: "Gemini", country: "Philippines" },
      Stacey: { birthName: "Stacey Aubrey Sevilleja", positions: ["Main rapper", "lead dancer", "sub-vocalist"], born: "2003-7-13", zodiac: "Cancer", country: "Philippines" },
      Mikha: { birthName: "Mikhaela Janna Lim", positions: ["Main rapper", "lead dancer", "visual"], born: "2003-11-8", zodiac: "Scorpio", country: "Philippines" },
      Sheena: { birthName: "Sheena Mae Catacutan", positions: ["Main dancer", "sub-vocalist", "youngest member"], born: "2004-5-9", zodiac: "Taurus", country: "Philippines" },
    }),
  },
  {
    slug: "hearts2hearts", name: "Hearts2Hearts", ring: "var(--ring-orchid)", tint: "var(--tint-orchid)",
    about: "Eight members, debuted on February 24, 2025. Their fans are called S2U.",
    agency: "SM Entertainment", country: korea, release: { title: "Next Chapter", detail: "Single, 2026" }, source: "https://kprofiles.com/hearts2hearts-members-profile/",
    members: crew({
      Jiwoo: { birthName: "Choi Ji-woo", positions: ["Leader", "dancer"], born: "2006-9-7", zodiac: "Virgo", country: korea },
      Carmen: { birthName: "Nyoman Ayu Carmenita", positions: ["Main vocalist"], born: "2006-3-28", zodiac: "Aries", country: "Indonesia" },
      Yuha: { birthName: "Yu Ha-ram", positions: ["Dancer"], born: "2007-4-12", zodiac: "Aries", country: korea },
      Stella: { birthName: "Kim Da-hyun", positions: [], born: "2007-6-18", zodiac: "Gemini" },
      Juun: { birthName: "Kim Ju-eun", positions: ["Main dancer", "rapper"], born: "2008-12-3", zodiac: "Sagittarius", country: korea },
      "A-na": { birthName: "Roh Yu-na", positions: [], born: "2008-12-20", zodiac: "Sagittarius", country: korea },
      Ian: { birthName: "Jeong Lee-an", positions: ["Center"], born: "2009-10-9", zodiac: "Libra", country: korea },
      "Ye-on": { birthName: "Kim Na-yeon", positions: ["Youngest member"], born: "2010-4-19", zodiac: "Aries", country: korea },
    }),
  },
  {
    slug: "bts", name: "BTS", ring: "var(--ring-violet)", tint: "var(--tint-violet)",
    about: "Seven members, debuted on June 13, 2013. Their fans are called ARMY.",
    agency: "BIGHIT MUSIC", country: korea, release: { title: "NORMAL", detail: "Single album, 2026" }, source: "https://kprofiles.com/bts-bangtan-boys-members-profile/",
    members: crew({
      RM: { birthName: "Kim Nam-joon", positions: ["Leader", "main rapper"], born: "1994-9-12", zodiac: "Virgo", country: korea, solo: "Indigo" },
      Jin: { birthName: "Kim Seok-jin", positions: ["Sub-vocalist", "visual"], born: "1992-12-4", zodiac: "Sagittarius", country: korea, solo: "The Astronaut" },
      Suga: { birthName: "Min Yoon-gi", positions: ["Lead rapper"], born: "1993-3-9", zodiac: "Pisces", country: korea, solo: "D-Day" },
      "J-Hope": { birthName: "Jung Ho-seok", positions: ["Main dancer", "sub-rapper", "sub-vocalist"], born: "1994-2-18", zodiac: "Aquarius", country: korea, solo: "Jack In The Box" },
      Jimin: { birthName: "Park Ji-min", positions: ["Main dancer", "lead vocalist"], born: "1995-10-13", zodiac: "Libra", country: korea, solo: "FACE" },
      V: { birthName: "Kim Tae-hyung", positions: ["Sub-vocalist", "visual"], born: "1995-12-30", zodiac: "Capricorn", country: korea, solo: "Layover" },
      "Jung Kook": { slug: "jung-kook", birthName: "Jeon Jeong-guk", positions: ["Main vocalist", "lead dancer", "sub-rapper", "center", "youngest member"], born: "1997-9-1", zodiac: "Virgo", country: korea, solo: "Seven" },
    }),
  },
  {
    slug: "stray-kids", name: "Stray Kids", ring: "var(--ring-lime)", tint: "var(--tint-lime)",
    about: "Eight members, debuted on March 25, 2018. Their fans are called STAY.",
    agency: "JYP Entertainment", country: korea, release: { title: "SUIATSU", detail: "Japanese mini-album, 2026" }, source: "https://kprofiles.com/stray-kids-members-profile/",
    members: crew({
      "Bang Chan": { slug: "bang-chan", birthName: "Christopher Chahn Bahng", positions: ["Leader", "producer", "vocalist", "dancer", "rapper"], born: "1997-10-3", zodiac: "Libra", country: korea },
      "Lee Know": { slug: "lee-know", birthName: "Lee Min-ho", positions: ["Dancer", "vocalist", "rapper"], born: "1998-10-25", zodiac: "Scorpio", country: korea },
      Changbin: { birthName: "Seo Chang-bin", positions: ["Rapper", "vocalist", "producer"], born: "1999-8-11", zodiac: "Leo", country: korea },
      Hyunjin: { birthName: "Hwang Hyun-jin", positions: ["Dancer", "rapper", "vocalist", "visual"], born: "2000-3-20", zodiac: "Pisces", country: korea },
      Han: { birthName: "Han Ji-sung", positions: ["Rapper", "vocalist", "producer"], born: "2000-9-14", zodiac: "Virgo", country: korea },
      Felix: { birthName: "Felix Lee", positions: ["Dancer", "rapper", "vocalist"], born: "2000-9-15", zodiac: "Virgo", country: "Australia" },
      Seungmin: { birthName: "Kim Seung-min", positions: ["Vocalist"], born: "2000-9-22", zodiac: "Virgo", country: korea },
      "I.N": { slug: "in", birthName: "Yang Jeong-in", positions: ["Vocalist", "youngest member"], born: "2001-2-8", zodiac: "Aquarius", country: korea },
    }),
  },
  {
    slug: "txt", name: "TXT", ring: "var(--ring-teal)", tint: "var(--tint-teal)",
    about: "Five members, debuted on March 4, 2019. Their fans are called MOA.",
    agency: "BIGHIT MUSIC", country: korea, release: { title: "Sweet Dreams", detail: "Single, 2026" }, source: "https://kprofiles.com/txt-members-profile/",
    members: crew({
      Soobin: { birthName: "Choi Soo-bin", positions: ["Leader"], born: "2000-12-5", zodiac: "Sagittarius", country: korea },
      Yeonjun: { birthName: "Choi Yeon-jun", positions: [], born: "1999-9-13", zodiac: "Virgo", country: korea, solo: "GGUM" },
      Beomgyu: { birthName: "Choi Beom-gyu", positions: ["Visual"], born: "2001-3-13", zodiac: "Pisces", country: korea, solo: "Panic" },
      Taehyun: { birthName: "Kang Tae-hyun", positions: [], born: "2002-2-5", zodiac: "Aquarius", country: korea },
      Hueningkai: { birthName: "Kai Kamal Huening", positions: ["Youngest member"], born: "2002-8-14", zodiac: "Leo", country: "United States" },
    }),
  },
  {
    slug: "enhypen", name: "ENHYPEN", ring: "var(--ring-sand)", tint: "var(--tint-sand)",
    about: "Six members, debuted on November 30, 2020. Their fans are called ENGENE.",
    agency: "BELIFT LAB", country: korea, release: { title: "THE SIN : PARALLEL WORLD", detail: "Single album, 2026" }, source: "https://kprofiles.com/enhypen-members-profile/",
    members: crew({
      Jungwon: { birthName: "Yang Jung-won", positions: ["Leader"], born: "2004-2-9", zodiac: "Aquarius", country: korea },
      Jay: { birthName: "Jay Park", positions: [], born: "2002-4-20", zodiac: "Taurus", country: "United States" },
      Jake: { birthName: "Jake Sim", positions: [], born: "2002-11-15", zodiac: "Scorpio", country: korea },
      Sunghoon: { birthName: "Park Sung-hoon", positions: ["Visual"], born: "2002-12-8", zodiac: "Sagittarius", country: korea },
      Sunoo: { birthName: "Kim Seon-woo", positions: [], born: "2003-6-24", zodiac: "Cancer", country: korea },
      "Ni-ki": { birthName: "Nishimura Riki", positions: ["Main dancer", "youngest member"], born: "2005-12-9", zodiac: "Sagittarius", country: "Japan" },
    }),
  },
  {
    slug: "ateez", name: "ATEEZ", ring: "var(--ring-steel)", tint: "var(--tint-steel)",
    about: "Eight members, debuted on October 24, 2018. Their fans are called ATINY.",
    agency: "KQ Entertainment", country: korea, release: { title: "GOLDEN HOUR : Part.6", detail: "Mini-album, 2026" }, source: "https://kprofiles.com/ateez-members-profile/",
    members: crew({
      Hongjoong: { birthName: "Kim Hong-joong", positions: ["Leader", "main rapper", "vocalist", "center"], born: "1998-11-7", zodiac: "Scorpio", country: korea },
      Seonghwa: { birthName: "Park Seong-hwa", positions: ["Vocalist", "rapper", "visual"], born: "1998-4-3", zodiac: "Aries", country: korea },
      Yunho: { birthName: "Jeong Yun-ho", positions: ["Main dancer", "vocalist"], born: "1999-3-23", zodiac: "Aries", country: korea },
      Yeosang: { birthName: "Kang Yeo-sang", positions: ["Vocalist", "rapper", "visual"], born: "1999-6-15", zodiac: "Gemini", country: korea },
      San: { birthName: "Choi San", positions: ["Main dancer", "lead vocalist"], born: "1999-7-10", zodiac: "Cancer", country: korea },
      Mingi: { birthName: "Song Min-gi", positions: ["Main dancer", "main rapper", "vocalist"], born: "1999-8-9", zodiac: "Leo", country: korea },
      Wooyoung: { birthName: "Jung Woo-young", positions: ["Main dancer", "vocalist"], born: "1999-11-26", zodiac: "Sagittarius", country: korea },
      Jongho: { birthName: "Choi Jong-ho", positions: ["Main vocalist", "youngest member"], born: "2000-10-12", zodiac: "Libra", country: korea },
    }),
  },
  {
    slug: "bigbang", name: "BIGBANG", ring: "var(--ring-gold)", tint: "var(--tint-gold)",
    about: "Three members, debuted on August 19, 2006. Their fans are called VIP.",
    agency: "YG Entertainment", country: korea, release: { title: "GiiiRIP", detail: "Digital single, 2026" }, source: "https://kprofiles.com/big-bang-members-profile/",
    members: crew({
      "G-DRAGON": { birthName: "Kwon Ji-yong", positions: ["Leader", "main rapper", "vocalist"], born: "1988-8-18", zodiac: "Leo", country: korea, label: "Galaxy Corporation" },
      Taeyang: { birthName: "Dong Young-bae", positions: ["Main vocalist", "main dancer"], born: "1988-5-18", zodiac: "Taurus", country: korea, label: "THEBLACKLABEL" },
      Daesung: { birthName: "Kang Dae-sung", positions: ["Lead vocalist", "youngest member"], born: "1989-4-26", zodiac: "Taurus", country: korea, label: "R&D Company" },
    }),
  },
  {
    slug: "cortis", name: "CORTIS", ring: "var(--ring-olive)", tint: "var(--tint-olive)",
    about: "Five members, debuted on August 18, 2025. Their fans are called COER.",
    agency: "BIGHIT MUSIC", country: korea, release: { title: "GREENGREEN_playextended", detail: "EP, 2026" }, source: "https://kprofiles.com/cortis-members-profile/",
    members: crew({
      Martin: { birthName: "Martin Edwards", positions: ["Leader"], born: "2008-3-20", zodiac: "Pisces" },
      James: { birthName: "Chao Yufan", positions: [], born: "2005-10-14", zodiac: "Libra" },
      Juhoon: { birthName: "Kim Ju-hoon", positions: [], born: "2008-1-3", zodiac: "Capricorn", country: korea },
      Seonghyeon: { birthName: "Eom Seong-hyeon", positions: [], born: "2009-1-13", zodiac: "Capricorn", country: korea },
      Keonho: { birthName: "An Keon-ho", positions: ["Youngest member"], born: "2009-2-14", zodiac: "Aquarius", country: korea },
    }),
  },
  {
    slug: "seventeen", name: "SEVENTEEN", ring: "var(--ring-quartz)", tint: "var(--tint-quartz)",
    about: "Thirteen members, debuted on May 26, 2015. Their fans are called CARAT.",
    agency: "Pledis Entertainment", country: korea, release: { title: "Tiny Light", detail: "Single, 2026" }, source: "https://kprofiles.com/seventeen-members-profile/",
    members: crew({
      "S.Coups": { slug: "s-coups", birthName: "Choi Seung-cheol", positions: ["Leader", "rapper", "sub-vocalist"], born: "1995-8-8", zodiac: "Leo", country: korea },
      Jeonghan: { birthName: "Yoon Jeong-han", positions: ["Lead vocalist", "visual"], born: "1995-10-4", zodiac: "Libra", country: korea },
      Joshua: { birthName: "Joshua Hong", positions: ["Lead vocalist", "visual"], born: "1995-12-30", zodiac: "Capricorn", country: "United States" },
      Jun: { birthName: "Wen Jun-hui", positions: ["Lead dancer", "sub-vocalist"], born: "1996-6-10", zodiac: "Gemini", country: "China" },
      Hoshi: { birthName: "Kwon Soon-young", positions: ["Main dancer", "lead vocalist", "sub-rapper"], born: "1996-6-15", zodiac: "Gemini", country: korea },
      Wonwoo: { birthName: "Jeon Won-woo", positions: ["Rapper", "sub-vocalist"], born: "1996-7-17", zodiac: "Cancer", country: korea },
      Woozi: { birthName: "Lee Ji-hoon", positions: ["Lead vocalist", "producer"], born: "1996-11-22", zodiac: "Scorpio", country: korea },
      The8: { birthName: "Xu Ming-hao", positions: ["Lead dancer", "sub-vocalist", "sub-rapper"], born: "1997-11-7", zodiac: "Scorpio", country: "China" },
      Mingyu: { birthName: "Kim Min-gyu", positions: ["Rapper", "sub-vocalist", "visual"], born: "1997-4-6", zodiac: "Aries", country: korea },
      DK: { birthName: "Lee Seok-min", positions: ["Main vocalist"], born: "1997-2-18", zodiac: "Aquarius", country: korea },
      Seungkwan: { birthName: "Boo Seung-kwan", positions: ["Main vocalist"], born: "1998-1-16", zodiac: "Capricorn", country: korea },
      Vernon: { birthName: "Hansol Vernon Chwe", positions: ["Rapper", "sub-vocalist", "visual"], born: "1998-2-18", zodiac: "Aquarius", country: "United States" },
      Dino: { birthName: "Lee Chan", positions: ["Main dancer", "sub-vocalist", "youngest member"], born: "1999-2-11", zodiac: "Aquarius", country: korea },
    }),
  },
];

/** With the birthdays the owner accepted on the site. The zodiac sign follows the date. */
const withBirth = (id: string, m: Member): Member => {
  const [year, month, day] = births[id]?.split("-").map(Number) ?? [];
  return year ? { ...m, born: { year, month, day }, zodiac: signOf(births[id]) } : m;
};
export const groups: Group[] = listed.map((g) => ({ ...g, members: g.members.map((m) => withBirth(`${g.slug}/${m.slug}`, m)) }));

export const everyone = groups.flatMap((group) => group.members.map((member) => ({ group, member })));

/** In English. For the visitor's language use groupsIn, everyoneIn and findGroupIn in i18n/names.ts. */
export const findGroup = (slug: string) => groups.find((g) => g.slug === slug);

/** The id used for saved stickers, votes and reminders. */
export const memberId = (group: Group, member: Member) => `${group.slug}/${member.slug}`;
export const memberHref = (group: Group, member: Member) => `/groups/${group.slug}/${member.slug}`;

// Every place a photo can go. The upload page and the server accept only these names.
export const groupSlot = (group: Group) => `group-${group.slug}`;
export const memberSlot = (group: Group, member: Member) => `member-${group.slug}-${member.slug}`;
export const coverSlot = (group: Group) => `cover-${group.slug}`;

export type PhotoSlot = { slot: string; label: string };
export const photoSlotsOf = (g: Group): PhotoSlot[] => [
  { slot: groupSlot(g), label: "Group photo" },
  ...g.members.map((m) => ({ slot: memberSlot(g, m), label: m.name })),
  { slot: coverSlot(g), label: "Album cover" },
];
export const photoSlots = groups.flatMap(photoSlotsOf);
