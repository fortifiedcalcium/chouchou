import type { Animal } from "@/components/art";

// Sample data from the design. Only BLACKPINK is filled in so far.
// To fill in another group, give it a `profile` with the same fields.

export type Shape = "circle" | "square" | "star" | "pill";

export type Member = {
  slug: string;
  name: string;
  animal: Animal;
  shape: Shape;
  tint: string;
  birthName: string;
  position: string;
  /** Used in the mascot bubble, for example "Main rapper". */
  intro: string;
  born: { year: number; month: number; day: number };
  zodiac: string;
  country: string;
  label: string;
  solo: string;
};

export type Group = {
  slug: string;
  name: string;
  ring: string;
  tint: string;
  profile?: {
    about: string;
    shortAbout: string;
    agency: string;
    release: { title: string; detail: string };
    members: Member[];
  };
};

const blackpink: Member[] = [
  {
    slug: "jisoo", name: "Jisoo", animal: "bunny", shape: "circle", tint: "var(--tint-pink)",
    birthName: "Kim Ji-soo", position: "Lead vocalist, visual", intro: "Lead vocalist and visual",
    born: { year: 1995, month: 1, day: 3 }, zodiac: "Capricorn", country: "South Korea", label: "BLISSOO", solo: "Amortage",
  },
  {
    slug: "jennie", name: "Jennie", animal: "bear", shape: "square", tint: "var(--tint-gray)",
    birthName: "Kim Jennie", position: "Main rapper", intro: "Main rapper",
    born: { year: 1996, month: 1, day: 16 }, zodiac: "Capricorn", country: "South Korea", label: "ODD ATELIER", solo: "Ruby",
  },
  {
    slug: "rose", name: "Rosé", animal: "cat", shape: "star", tint: "var(--tint-rose)",
    birthName: "Park Chae-young", position: "Main vocalist, lead dancer", intro: "Main vocalist and lead dancer",
    born: { year: 1997, month: 2, day: 11 }, zodiac: "Aquarius", country: "New Zealand", label: "THEBLACKLABEL", solo: "rosie",
  },
  {
    slug: "lisa", name: "Lisa", animal: "chick", shape: "pill", tint: "var(--tint-cream)",
    birthName: "Lalisa Manobal", position: "Main dancer, lead rapper", intro: "Main dancer and lead rapper",
    born: { year: 1997, month: 3, day: 27 }, zodiac: "Aries", country: "Thailand", label: "LLOUD", solo: "Alter Ego",
  },
];

export const groups: Group[] = [
  {
    slug: "blackpink", name: "BLACKPINK", ring: "var(--pink)", tint: "var(--tint-pink)",
    profile: {
      about: "Four members, debuted on August 8, 2016. Their fans are called BLINK.",
      shortAbout: "Four members. Tap Collect to put your favorites on your sheet.",
      agency: "YG Entertainment",
      release: { title: "Deadline", detail: "Mini-album, 2026" },
      members: blackpink,
    },
  },
  { slug: "izna", name: "IZNA", ring: "var(--ring-blue)", tint: "var(--tint-blue)" },
  { slug: "twice", name: "TWICE", ring: "var(--ring-orange)", tint: "var(--tint-orange)" },
  { slug: "aespa", name: "aespa", ring: "var(--ring-purple)", tint: "var(--tint-purple)" },
  { slug: "ive", name: "IVE", ring: "var(--ring-yellow)", tint: "var(--tint-yellow)" },
  { slug: "babymonster", name: "BABYMONSTER", ring: "var(--ring-red)", tint: "var(--tint-red)" },
  { slug: "illit", name: "ILLIT", ring: "var(--ring-mint)", tint: "var(--tint-mint)" },
  { slug: "le-sserafim", name: "LE SSERAFIM", ring: "var(--ring-silver)", tint: "var(--tint-silver)" },
];

/** A group whose members are filled in. */
export type FullGroup = Group & { profile: NonNullable<Group["profile"]> };

export const findGroup = (slug: string) => groups.find((g) => g.slug === slug);
export const isFull = (g: Group | undefined): g is FullGroup => Boolean(g?.profile);
export const sampleGroup = groups.find(isFull)!;

/** The id used for saved stickers, votes and reminders. */
export const memberId = (group: Group, member: Member) => `${group.slug}/${member.slug}`;
export const memberHref = (group: Group, member: Member) => `/groups/${group.slug}/${member.slug}`;

// Every place a photo can go. The upload page and the server accept only these names.
export const groupSlot = (group: Group) => `group-${group.slug}`;
export const memberSlot = (group: Group, member: Member) => `member-${group.slug}-${member.slug}`;
export const coverSlot = (group: Group) => `cover-${group.slug}`;

export const photoSlots: { slot: string; label: string }[] = groups.flatMap((g) => [
  { slot: groupSlot(g), label: `${g.name}, group photo` },
  ...(g.profile
    ? [
        ...g.profile.members.map((m) => ({ slot: memberSlot(g, m), label: `${g.name}, ${m.name}` })),
        { slot: coverSlot(g), label: `${g.name}, album cover` },
      ]
    : []),
]);
