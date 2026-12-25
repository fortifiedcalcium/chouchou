import type { Animal } from "@/components/art";

// Groups and members. To add a group, copy one below: its page, stickers, poll, birthdays and photo spaces follow.
// Leave out anything that is not known. Never guess a fact.

export type Shape = "circle" | "square" | "scallop" | "pill";

export type Member = {
  slug: string;
  name: string;
  animal: Animal;
  shape: Shape;
  tint: string;
  birthName: string;
  positions: string[];
  born: { year: number; month: number; day: number };
  zodiac: string;
  country: string;
  label?: string;
  solo?: string;
};

export type Group = {
  slug: string;
  name: string;
  ring: string;
  tint: string;
  about: string;
  agency: string;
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

type Facts = Pick<Member, "birthName" | "positions" | "zodiac" | "country" | "label" | "solo"> & { slug?: string; born: string };

/** Members by name. `born` is year-month-day. */
const crew = (facts: Record<string, Facts>): Member[] =>
  Object.entries(facts).map(([name, { slug = name.toLowerCase(), born, ...rest }], i) => {
    const [year, month, day] = born.split("-").map(Number);
    return { slug, name, ...looks[i % looks.length], ...rest, born: { year, month, day } };
  });

const korea = "South Korea";

export const groups: Group[] = [
  {
    slug: "blackpink", name: "BLACKPINK", ring: "var(--pink)", tint: "var(--tint-pink)",
    about: "Four members, debuted on August 8, 2016. Their fans are called BLINK.",
    agency: "YG Entertainment", release: { title: "Deadline", detail: "Mini-album, 2026" }, source: "https://kprofiles.com/black-pink-members-profile/",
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
    agency: "WAKEONE Entertainment", release: { title: "IWALY (Remain in Love)", detail: "Digital single, 2026" }, source: "https://kprofiles.com/izna-members-profile/",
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
    agency: "JYP Entertainment", release: { title: "#BEST 2015-2025", detail: "Best album, 2026" }, source: "https://kprofiles.com/twice-members-profile/",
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
    agency: "SM Entertainment", release: { title: "KISS N TELL", detail: "Japanese mini-album, 2026" }, source: "https://kprofiles.com/aespa-profile/",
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
    agency: "Starship Entertainment", release: { title: "Looks Can Kill", detail: "EP, 2026" }, source: "https://kprofiles.com/ive-members-profile/",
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
    agency: "YG Entertainment", release: { title: "DESERVE", detail: "Digital single, 2026" }, source: "https://kprofiles.com/babymonster-members-profile/",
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
    agency: "BELIFT LAB", release: { title: "BREAK EVEN", detail: "Mini-album, 2026" }, source: "https://kprofiles.com/illit-members-profile/",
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
    agency: "Source Music", release: { title: "Made My Night", detail: "Single album, 2026" }, source: "https://kprofiles.com/le-sserafim-members-profile/",
    members: crew({
      Chaewon: { birthName: "Kim Chae-won", positions: ["Leader", "vocalist", "dancer"], born: "2000-8-1", zodiac: "Leo", country: korea },
      Sakura: { birthName: "Miyawaki Sakura", positions: ["Vocalist", "rapper", "dancer"], born: "1998-3-19", zodiac: "Pisces", country: "Japan" },
      Yunjin: { birthName: "Huh Yun-jin", positions: ["Vocalist", "rapper"], born: "2001-10-8", zodiac: "Libra", country: korea },
      Kazuha: { birthName: "Nakamura Kazuha", positions: ["Sub-vocalist", "rapper", "dancer"], born: "2003-8-9", zodiac: "Leo", country: "Japan" },
      Eunchae: { birthName: "Hong Eun-chae", positions: ["Vocalist", "lead dancer", "youngest member"], born: "2006-11-10", zodiac: "Scorpio", country: korea },
    }),
  },
];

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
