// Members' own accounts. Read on kprofiles.com and checked against a second source on 2026-12-25.
// Only accounts that are surely the member's own: no fan pages, no second or private accounts, nothing guessed.
// BABYMONSTER, ILLIT and IZNA members had none then. Usernames change, so look again now and then.

export type Social = { instagram?: string; tiktok?: string; /** The name shown, then the address of the channel. */ youtube?: [name: string, path: string] };

export const socials: Record<string, Social> = {
  "blackpink/jisoo": { instagram: "sooyaaa__", youtube: ["행복지수 103%", "@sooyaaa__"] },
  "blackpink/jennie": { instagram: "jennierubyjane", tiktok: "jennierubyjane", youtube: ["Jennierubyjane Official", "channel/UCNYi_zGmR519r5gYdOKLTjQ"] },
  "blackpink/rose": { instagram: "roses_are_rosie", tiktok: "roses_are_rosie", youtube: ["ROSÉ", "channel/UCBo1hnzxV9rz3WVsv__Rn1g"] },
  "blackpink/lisa": { instagram: "lalalalisa_m", tiktok: "lalalalisa_m", youtube: ["Lilifilm", "channel/UC35HKvKYPkri4Grd5KXl3wQ"] },
  "twice/nayeon": { instagram: "nayeonyny" }, "twice/jeongyeon": { instagram: "jy_piece" }, "twice/momo": { instagram: "momo" },
  "twice/sana": { instagram: "m.by__sana" }, "twice/jihyo": { instagram: "_zyozyo" }, "twice/mina": { instagram: "mina_sr_my" },
  "twice/dahyun": { instagram: "dahhyunnee" }, "twice/chaeyoung": { instagram: "chaeyo.0" }, "twice/tzuyu": { instagram: "thinkaboutzu" },
  "aespa/karina": { instagram: "katarinabluu" }, "aespa/giselle": { instagram: "aerichandesu" }, "aespa/winter": { instagram: "imwinter" }, "aespa/ningning": { instagram: "imnotningning" },
  "ive/yujin": { instagram: "_yujin_an" }, "ive/gaeul": { instagram: "fallingin__fall" }, "ive/rei": { instagram: "reinyourheart" },
  "ive/wonyoung": { instagram: "for_everyoung10" }, "ive/liz": { instagram: "liz.yeyo" }, "ive/leeseo": { instagram: "eeseooes" },
  "le-sserafim/chaewon": { instagram: "_chaechae_1" }, "le-sserafim/sakura": { instagram: "39saku_chan" }, "le-sserafim/yunjin": { instagram: "jenaissante" },
  "le-sserafim/kazuha": { instagram: "zuhazana" }, "le-sserafim/eunchae": { instagram: "hhh.e_c.v" },
  "bts/rm": { instagram: "rkive" }, "bts/jin": { instagram: "jin" }, "bts/suga": { instagram: "agustd" }, "bts/j-hope": { instagram: "uarmyhope" },
  "bts/jimin": { instagram: "j.m" }, "bts/v": { instagram: "thv" }, "bts/jung-kook": { instagram: "mnijungkook" },
  "stray-kids/bang-chan": { instagram: "gnabnahc" }, "stray-kids/lee-know": { instagram: "t.leeknowsaurus" }, "stray-kids/changbin": { instagram: "jutdwae" },
  "stray-kids/hyunjin": { instagram: "hynjinnnn" }, "stray-kids/han": { instagram: "_doolsetnet" }, "stray-kids/felix": { instagram: "yong.lixx" },
  "stray-kids/seungmin": { instagram: "miniseungkim" }, "stray-kids/in": { instagram: "i.2.n.8" },
  "txt/soobin": { instagram: "page.soobin" }, "txt/yeonjun": { instagram: "yawnzzn" }, "txt/beomgyu": { instagram: "bamgyuuuu" },
  "txt/taehyun": { instagram: "you.th" }, "txt/hueningkai": { instagram: "kaikamal_" },
  "enhypen/jungwon": { instagram: "jwnismygarden" }, "enhypen/jay": { instagram: "j.p.emerald" }, "enhypen/jake": { instagram: "jakeeee.s" },
  "enhypen/sunghoon": { instagram: "sunghoon_pxrk" }, "enhypen/sunoo": { instagram: "sunuo.0" }, "enhypen/ni-ki": { instagram: "nlllilllkllli" },
  "bini/jhoanna": { instagram: "bini_jhoanna" }, "bini/aiah": { instagram: "bini_aiah" }, "bini/colet": { instagram: "bini_colet" }, "bini/maloi": { instagram: "bini_maloi" }, "bini/gwen": { instagram: "bini_gwen" }, "bini/stacey": { instagram: "bini_stacey" }, "bini/mikha": { instagram: "bini_mikha" }, "bini/sheena": { instagram: "bini_sheena" },
  "ateez/hongjoong": { instagram: "no1likeme8_8" }, "ateez/seonghwa": { instagram: "_starhwa_" }, "ateez/yunho": { instagram: "yunou._.u" }, "ateez/yeosang": { instagram: "im_ovation" },
  "ateez/san": { instagram: "choi3an" }, "ateez/mingi": { instagram: "fixon_n_on" }, "ateez/wooyoung": { instagram: "wooyounggg__" }, "ateez/jongho": { instagram: "imfinalho_" },
  "bigbang/g-dragon": { instagram: "xxxibgdrgn" }, "bigbang/taeyang": { instagram: "__youngbae__" }, "bigbang/daesung": { instagram: "d_lable_official" }, "seventeen/s-coups": { instagram: "sound_of_coups" },
  "seventeen/jeonghan": { instagram: "jeonghaniyoo_n" }, "seventeen/joshua": { instagram: "joshu_acoustic" }, "seventeen/jun": { instagram: "junhui_moon" }, "seventeen/hoshi": { instagram: "ho5hi_kwon" },
  "seventeen/wonwoo": { instagram: "everyone_woo" }, "seventeen/woozi": { instagram: "woozi_universefactory" }, "seventeen/the8": { instagram: "xuminghao_o" }, "seventeen/mingyu": { instagram: "min9yu_k" },
  "seventeen/dk": { instagram: "dk_is_dokyeom" }, "seventeen/seungkwan": { instagram: "pledis_boos" }, "seventeen/dino": { instagram: "feat.dino" },
};

/** The groups' own Instagram accounts, for tagging them in our posts. Each was on kprofiles.com and in a second source on 2026-12-27. */
export const groupInstagram: Record<string, string> = {
  blackpink: "blackpinkofficial", izna: "izna_offcl", twice: "twicetagram", aespa: "aespa_official", ive: "ivestarship", babymonster: "babymonster_ygofficial",
  illit: "illit_official", "le-sserafim": "le_sserafim", xonara: "officialxonara", rescene: "rescene_official", bini: "bini_ph", hearts2hearts: "hearts2hearts", bts: "bts.bighitofficial", "stray-kids": "realstraykids", txt: "txt_bighit", enhypen: "enhypen", ateez: "ateez_official_", bigbang: "bigbang_2xx6", cortis: "cortis", seventeen: "saythename_17",
};
/** Tags for a caption on Instagram: the member's own account, if there is one, then the group's. */
export const instagramTags = (slug: string, members: string[]) => [...members.map((m) => socials[`${slug}/${m}`]?.instagram), groupInstagram[slug]].filter(Boolean).map((name) => `@${name}`).join(" ");

type Row = { site: string; icon: "instagram" | "tiktok" | "youtube"; shown: string; link: string };
const account = { Instagram: "https://www.instagram.com/", TikTok: "https://www.tiktok.com/@" };
/** A row with its icon. The address follows from the name, except on YouTube. */
export function socialRow(site: string, shown: string, link?: string): Row {
  const at = account[site as keyof typeof account];
  return { site, icon: site.toLowerCase() as Row["icon"], shown, link: link ?? `${at}${shown.replace(/^@/, "")}${site === "Instagram" ? "/" : ""}` };
}
/** The site names are the same in every language. */
export function socialRows(id: string): Row[] {
  const { instagram, tiktok, youtube } = socials[id] ?? {};
  return [
    ...(instagram ? [socialRow("Instagram", `@${instagram}`)] : []), ...(tiktok ? [socialRow("TikTok", `@${tiktok}`)] : []),
    ...(youtube ? [socialRow("YouTube", youtube[0], `https://www.youtube.com/${youtube[1]}`)] : []),
  ];
}
