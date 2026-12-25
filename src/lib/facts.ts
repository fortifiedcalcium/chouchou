import type { Group, Member } from "./data";
import * as ja from "./i18n/facts.ja";
import * as ko from "./i18n/facts.ko";
import type { Lang } from "./i18n/lang";

// Longer facts for the group and member pages, read from kprofiles.com on 2026-12-25 and written in our own words.
// Only pages built on the server use this file, so it adds nothing to what a phone has to download.
// Korean and Japanese are in i18n/facts.ko.ts and facts.ja.ts, line for line. Change all three together.
// Leave out rumors, dating, family, health and body details. Leave out anything two pages disagree on.

export type MemberFacts = {
  /** The stage name in Hangul or in the member's own script. */
  script: string;
  nationality: string;
  city?: string;
  mbti?: string;
  /** The member's page on kprofiles.com, linked under the facts. */
  source: string;
  facts: string[];
};

const kp = (page: string) => `https://kprofiles.com/${page}/`;
const korean = "South Korean";

const groupFacts: Record<string, string[]> = {
  blackpink: [
    "Debuted with the single album “Square One”.",
    "Black and pink are on the logo and merchandise, though they were never announced as official colors.",
    "Signed with the American label Interscope Records in October 2018.",
    "Renewed with YG Entertainment for group work in December 2023. Each member runs her solo work separately.",
  ],
  izna: [
    "Formed on the survival show “I-LAND 2: N/α”, with producer Teddy and THEBLACKLABEL.",
    "The name stands for “anytime, anywhere, anything”.",
    "Debuted with the mini-album “N/a”.",
    "Began with seven members. Yoon Jiyoon left in August 2025.",
    "Released a first Japanese mini-album, “HANDLE WITH CARE”, in September 2026.",
  ],
  twice: [
    "Formed on the survival show “SIXTEEN”.",
    "The name means they reach you twice: once through the ears, once through the eyes.",
    "Debuted with the mini-album “The Story Begins”.",
    "Official colors: apricot and neon magenta.",
    "Momo, Sana and Mina are also a trio called MISAMO.",
    "Jeongyeon and Chaeyoung left JYP Entertainment in 2026 and are still members of TWICE.",
  ],
  aespa: [
    "The “ae” joins “avatar” and “experience”: the idea of meeting another you.",
    "Each member has a virtual counterpart.",
    "Debuted with the digital single “Black Mamba”.",
    "Official color: aurora.",
    "Debuted in Japan on July 3, 2024 with “Hot Mess”.",
    "Their second world tour was “SYNK: PARALLEL LINE”.",
  ],
  ive: [
    "The name comes from “I have”: being sure of what you already have.",
    "Debuted with the single album “ELEVEN”.",
    "Debuted in Japan on October 19, 2022.",
    "Put out their first English release on January 19, 2024.",
  ],
  babymonster: [
    "Debuted with the digital single “BATTER UP”.",
    "Six members took part in the debut. All seven have been together since April 2024.",
    "Released their first mini-album in April 2024.",
    "Fan colors: red and black.",
  ],
  illit: [
    "Formed on the survival show “R U Next?”, made by HYBE and JTBC.",
    "The name joins “I will” and “it”: they can become anything they want.",
    "Debuted with the mini-album “SUPER REAL ME”.",
    "Debuted in Japan on September 1, 2025 with “Toki Yo Tomare”.",
  ],
  "le-sserafim": [
    "The name is an anagram of “I’m fearless”.",
    "Debuted with the mini-album “FEARLESS”.",
    "Official color: Fearless Blue.",
    "Began with six members, and has been five since July 2022.",
  ],
};

const memberFacts: Record<string, MemberFacts> = {
  "blackpink/jisoo": { script: "지수", nationality: korean, city: "Gunpo", mbti: "INFP", source: kp("jisoo-profile"), facts: [
    "Joined YG in July 2011 and trained for about five years.",
    "Made her solo debut with “ME” in March 2023.",
    "Played Eun Young-ro in the drama “Snowdrop”.",
    "Plays the piano and the drums.",
    "Speaks Korean, Japanese and some Chinese.",
    "Likes novels, manga and PC games. Her favorite color is purple.",
  ] },
  "blackpink/jennie": { script: "제니", nationality: korean, city: "Seongnam", mbti: "INFJ", source: kp("jennie-facts-profile"), facts: [
    "Trained for almost six years.",
    "Released her first solo song, “SOLO”, in November 2018.",
    "Began acting in “The Idol” in 2023.",
    "Founded her own label, ODD ATELIER, in November 2023.",
    "Plays the piano and the flute.",
    "Speaks Korean, Japanese and English.",
  ] },
  "blackpink/rose": { script: "로제", nationality: "South Korean and New Zealander", city: "Auckland", mbti: "ENFP", source: kp("rose-blackpink-profile"), facts: [
    "Came first in YG’s audition in Australia, then trained for about four years.",
    "Made her solo debut with “R” on March 12, 2021.",
    "Works with THEBLACKLABEL and Atlantic Records on solo music.",
    "Plays the piano and the guitar, and draws.",
    "Speaks Korean, English and Japanese.",
    "Likes mangoes and the color blue. One nickname is Pasta.",
  ] },
  "blackpink/lisa": { script: "리사, ลิซ่า", nationality: "Thai", city: "Buriram Province", mbti: "ISFP", source: kp("lisa-blackpink-profile"), facts: [
    "Was the only person accepted at YG’s 2010 audition in Thailand.",
    "Made her solo debut in September 2021.",
    "Founded her own company, LLOUD, and works with RCA Records.",
    "Acted in “The White Lotus” in 2025.",
    "Plays the ukulele and the guitar, and takes photos.",
    "Speaks Thai, Korean, English, Japanese and some Chinese.",
  ] },

  "izna/mai": { script: "마이", nationality: "Japanese", city: "Gotō, Nagasaki", mbti: "ISTP", source: kp("mai-izna-profile"), facts: [
    "Passed the first round of LDH’s “iCON Z” audition in 2021.",
    "Joined WAKEONE as a trainee in 2022.",
    "Joined the group through “I-LAND 2”.",
    "Speaks Japanese, Korean and English.",
    "Likes knitting, cooking, grapefruit, Hello Kitty and My Melody.",
    "Her nickname is Impact Princess, and her favorite number is 6.",
  ] },
  "izna/jeemin": { script: "방지민", nationality: korean, city: "Busan", mbti: "INFP", source: kp("jeemin-izna-profile"), facts: [
    "Acted in the drama “Remember” as a child.",
    "Trained at Source Music from about 2019.",
    "Competed on “R U Next?” in 2023.",
    "Finished second on “I-LAND 2”.",
    "Speaks Japanese well.",
    "Likes walks, jumping rope, watermelon, spring and dogs.",
  ] },
  "izna/koko": { script: "코코, ここ", nationality: "Japanese", mbti: "ESFJ", source: kp("koko-izna-profile"), facts: [
    "Has danced since the age of three.",
    "Was a trainee at AVEX.",
    "Finished fourth on “I-LAND 2”, where she was voted the top dancer.",
    "Can rap too, and is a fan of 2NE1 and CL.",
    "Likes sports, movies and the color purple.",
    "Favorite ice cream: chocolate, and cookies and cream.",
  ] },
  "izna/sarang": { script: "유사랑", nationality: korean, city: "Busan", mbti: "INFP", source: kp("sarang-izna-profile"), facts: [
    "Passed auditions at Source Music and JYP Entertainment.",
    "Finished fifth on “I-LAND 2”.",
    "Likes sports, movies and being outdoors.",
    "Stays up late, and her symbol is an owl.",
    "Likes mangoes, winter, pale purple and sky blue.",
  ] },
  "izna/jungeun": { script: "최정은", nationality: korean, city: "Incheon", mbti: "ISTJ", source: kp("jungeun-izna-profile"), facts: [
    "Competed on the singing show “CAP-TEEN” in 2020.",
    "Won “I-LAND 2” with 823,393 votes.",
    "Was the center of the show’s theme song, “FINAL LOVE SONG”.",
    "Likes music, movies and sports.",
    "Her nickname is Baby Cheetah, and her favorite color is black.",
  ] },
  "izna/saebi": { script: "정세비", nationality: korean, city: "Seoul", mbti: "ENFP", source: kp("saebi-izna-profile"), facts: [
    "Trained the longest of the WAKEONE trainees on “I-LAND 2”.",
    "Finished sixth on the show with 294,721 votes.",
    "Speaks Korean and English, and spent three months in New Zealand.",
    "Likes reading, movies and being outdoors.",
    "Her favorite colors are pink and red.",
  ] },

  "twice/jihyo": { script: "지효", nationality: korean, city: "Guri", mbti: "ESTP", source: kp("jihyo-facts-profile-jihyos-ideal-type"), facts: [
    "Trained at JYP for about ten years, starting in third grade.",
    "Became leader by a vote of the members.",
    "Wrote the words of “Eye Eye Eyes” with Chaeyoung.",
    "Made her solo debut with “ZONE” on August 18, 2023.",
    "Uses both hands equally well.",
    "Likes webtoons, karaoke, R&B and soul. Her color in the group is apricot.",
  ] },
  "twice/nayeon": { script: "나연", nationality: korean, city: "Seoul", mbti: "ISTP", source: kp("nayeon-facts-profile-nayeon-ideal-type"), facts: [
    "Passed JYP’s open audition in 2010.",
    "Was meant to debut in 6mix, a group that was planned before TWICE.",
    "Made her solo debut on June 24, 2022.",
    "Appeared in music videos by San E, GOT7, Jun. K and miss A.",
    "Plays badminton.",
    "Her color in the group is sky blue.",
  ] },
  "twice/jeongyeon": { script: "정연", nationality: korean, city: "Suwon", mbti: "ESFJ", source: kp("jeongyeon-facts-profile-ideal-type"), facts: [
    "Passed JYP’s sixth open audition in 2010.",
    "Appeared in GOT7’s “Girls Girls Girls” and miss A’s “Only You” videos.",
    "Plays the saxophone and some guitar.",
    "Likes building Lego and Nanoblock sets, and keeping things tidy.",
    "Uses both hands equally well, and loves tteokbokki.",
    "Her color in the group is yellow-green.",
  ] },
  "twice/momo": { script: "모모", nationality: "Japanese", city: "Kyōtanabe", source: kp("momo-facts-profile-momos-ideal-type"), facts: [
    "Has danced since the age of three. A dance video got her scouted.",
    "Passed her JYP audition on April 13, 2012.",
    "Left “SIXTEEN” in episode 6, then was added to TWICE at the end.",
    "Is one third of the trio MISAMO.",
    "Loves urban and hip-hop dance. Fans call her a dancing machine.",
    "Collects stuffed toys. Her color in the group is pink.",
  ] },
  "twice/sana": { script: "사나", nationality: "Japanese", city: "Osaka", source: kp("sana-facts-profile-sana-ideal-type"), facts: [
    "Passed her JYP audition on April 13, 2012.",
    "Appeared in GOT7’s “A” video before her debut.",
    "Is one third of the trio MISAMO.",
    "Does calligraphy.",
    "Collects perfumes and body mists.",
    "Likes horror movies and spicy food. Her color in the group is purple.",
  ] },
  "twice/mina": { script: "미나", nationality: "Japanese", city: "San Antonio, Texas", mbti: "ISTP", source: kp("mina-facts-profile-mina-ideal-type"), facts: [
    "Danced ballet for 11 years.",
    "Joined JYP on January 2, 2014.",
    "Is one third of the trio MISAMO.",
    "Appeared in videos by Junho, GOT7, Wooyoung and miss A before her debut.",
    "Likes shopping and finding good restaurants.",
    "Her nicknames are Penguin and Black Swan. Her color in the group is mint.",
  ] },
  "twice/dahyun": { script: "다현", nationality: korean, city: "Seongnam", source: kp("dahyun-twice-facts-profile-dahyun-ideal-type"), facts: [
    "Passed her JYP audition on July 7, 2012. SM and YG accepted her too.",
    "Went viral with an eagle dance before her debut.",
    "Appeared in GOT7’s “Stop Stop It” and Wooyoung’s “Rose” videos.",
    "Plays the piano.",
    "Her color in the group is white.",
  ] },
  "twice/chaeyoung": { script: "채영", nationality: korean, city: "Seoul", mbti: "INFP", source: kp("chaeyoung-twice-facts-profile-chaeyoung-ideal-type"), facts: [
    "Passed her JYP audition on June 6, 2012.",
    "Writes raps, and wrote the words of “Eye Eye Eyes” with Jihyo.",
    "Appeared in GOT7’s “Stop Stop It” and miss A’s “Only You” videos.",
    "Left JYP in August 2026 and is still a member of TWICE.",
    "Likes drawing, basketball and Disney cartoons.",
    "Her color in the group is red, and her symbol is a strawberry.",
  ] },
  "twice/tzuyu": { script: "쯔위", nationality: "Taiwanese", city: "Tainan", source: kp("tzuyu-facts-profile-tzuyu-ideal-type"), facts: [
    "Was found by JYP at an arts workshop in Tainan in 2012, and moved to Korea that November.",
    "Joined TWICE through “SIXTEEN”.",
    "Made her solo debut with “abouTZU” on September 6, 2024.",
    "Appeared in videos by GOT7 and miss A.",
    "Can move her ears. Her nicknames are Chewy and Yoda.",
    "Likes pop music, Beyoncé and spring. Her color in the group is blue.",
  ] },

  "aespa/karina": { script: "카리나", nationality: korean, city: "Seongnam", source: kp("karina-aespa-profile"), facts: [
    "Trained for four years.",
    "Appeared in Taemin’s “Want” video before her debut.",
    "Her solo song “UP” reached the top of Melon’s TOP 100.",
    "Is also a member of the SM group GOT the beat.",
    "Has a black belt in taekwondo, and won a prize for playing the piano.",
    "Likes reading, shopping, mobile games, cats and the color blue.",
  ] },
  "aespa/giselle": { script: "지젤", nationality: "Japanese and Korean", city: "Seoul", mbti: "INFJ", source: kp("giselle-aespa-profile"), facts: [
    "Trained for 11 months.",
    "Speaks English, Korean and Japanese.",
    "Sang alto in a choir for four years.",
    "Plays the guitar, and loves musical theater.",
    "Is good at imitating people.",
    "Likes dogs and the color black. Her nickname is Riri.",
  ] },
  "aespa/winter": { script: "윈터", nationality: korean, city: "Busan", mbti: "INTJ", source: kp("winter-aespa-profile"), facts: [
    "Trained for four years.",
    "Is also a member of the SM group GOT the beat.",
    "Is good at tongue twisters.",
    "Likes action and war movies, such as “Tenet” and “American Sniper”.",
    "Is a fan of EXO.",
    "Likes polar foxes, milk and snacks. One nickname is Baby Rabbit.",
  ] },
  "aespa/ningning": { script: "닝닝", nationality: "Chinese", city: "Harbin", source: kp("ningning-aespa-profile"), facts: [
    "Sang on the children’s show “Let’s Sing Kids” in China.",
    "Was introduced as an SM Rookies trainee on September 19, 2016.",
    "Wrote and composed a song of her own at 18.",
    "Plays the piano and the guitar.",
    "Speaks Mandarin, Korean and English.",
    "Likes cooking, tigers and cats. One nickname is Ningbao.",
  ] },

  "ive/yujin": { script: "안유진", nationality: korean, city: "Daejeon", mbti: "ISTP", source: kp("an-yujin-ive-profile"), facts: [
    "Trained for one year and four months.",
    "Finished fifth on “PRODUCE 48” in 2018 and debuted in IZ*ONE.",
    "Hosted the music show “Inkigayo”.",
    "Sang on “King of Mask Singer”.",
    "Plays the piano and dances hip-hop.",
    "Favorite ice cream: green tea. Her color in the group is magenta.",
  ] },
  "ive/gaeul": { script: "가을", nationality: korean, mbti: "ISTJ", source: kp("gaeul-ive-profile"), facts: [
    "Began training in eighth grade, and trained for three to four years.",
    "Grew up in Incheon.",
    "Writes rap lyrics.",
    "Likes mystery novels and horror movies.",
    "Her favorite season is spring, and her favorite color is pink.",
    "Is known as the funny one. The members call her Grandma.",
  ] },
  "ive/rei": { script: "레이", nationality: "Japanese", city: "Nagoya", mbti: "INFJ", source: kp("rei-ive-profile"), facts: [
    "Was the fifth member to be revealed, on November 6, 2021.",
    "Moved to Seoul after passing her audition, and shared a room with Liz.",
    "Is good at drawing, and makes jewelry.",
    "Is left-handed.",
    "Listens to R&B, hip-hop and jazz.",
    "Looks up to Joy of Red Velvet.",
  ] },
  "ive/wonyoung": { script: "장원영", nationality: korean, city: "Seoul", mbti: "ENTJ", source: kp("jang-wonyoung-ive-profile"), facts: [
    "Finished first on “PRODUCE 48” in 2018 and debuted in IZ*ONE.",
    "Hosted “Music Bank” from October 2021 to January 2022.",
    "Plays the piano, the violin and the flute.",
    "Speaks Korean, English and some Japanese.",
    "Likes mint chocolate ice cream and Snow White.",
    "Her symbol is a rabbit, and her color is red.",
  ] },
  "ive/liz": { script: "리즈", nationality: korean, city: "Jeju", mbti: "INTP", source: kp("liz-ive-profile-and-facts"), facts: [
    "Passed her Starship audition in 2019.",
    "Was the fourth member to be revealed, on November 5, 2021.",
    "Appeared in the “This Christmas” video by Taeyeon, her favorite singer.",
    "Took her stage name from Elizabeth in “Pride and Prejudice”.",
    "Plays the piano and likes sports.",
    "Her symbol is a cat, and her color is cyan.",
  ] },
  "ive/leeseo": { script: "이서", nationality: korean, city: "Seoul", mbti: "ESTP", source: kp("leeseo-ive-profile"), facts: [
    "Modeled for SM as a child, then trained at YG.",
    "Hosted “Inkigayo” from April 2024 to December 2025.",
    "Sang “May lily” for a webtoon soundtrack in 2024.",
    "Plays the piano and likes swimming.",
    "Likes Kuromi, Earl Grey tea, R&B and the color pink.",
  ] },

  "babymonster/ruka": { script: "루카", nationality: "Japanese", city: "Yamaguchi Prefecture", source: kp("ruka-babymonster-profile-and-facts"), facts: [
    "Was in a Japanese girl group, Shibu3 project.",
    "Joined YG in 2018.",
    "Has danced since the age of six. Hip-hop is her specialty.",
    "Speaks Japanese, Korean and English.",
    "Likes pilates.",
    "Her favorite BABYMONSTER song is “Forever”.",
  ] },
  "babymonster/pharita": { script: "파리타, ภาริตา", nationality: "Thai", city: "Bangkok", mbti: "INTP", source: kp("pharita-babymonster-profile"), facts: [
    "Was chosen from 1,226 people at YG’s audition in July 2020.",
    "Modeled as a child, and won first place at Inter Model Thailand.",
    "Was the sixth member to be revealed, on February 2, 2023.",
    "Speaks Thai, English and Korean.",
    "Is the only left-handed member.",
    "Likes anime, zoos, giraffes, birds and the color blue.",
  ] },
  "babymonster/asa": { script: "아사", nationality: "Japanese", city: "Tokyo", mbti: "INFP", source: kp("asa-babymonster-profile-and-facts"), facts: [
    "Performed in musicals before her debut, including one in 2017.",
    "Has written and composed a song of her own.",
    "Speaks Japanese, Korean and a little English.",
    "Likes dancing, cooking and jumping rope.",
    "Is a fan of Doja Cat.",
    "Her symbol is a rabbit, and her color is violet.",
  ] },
  "babymonster/ahyeon": { script: "아현", nationality: korean, city: "Chuncheon", mbti: "ISTJ", source: kp("ahyeon-babymonster-profile"), facts: [
    "Has danced since the age of five.",
    "Passed auditions at JYP and Banana Culture, then trained at YG for about four years.",
    "Was the second member to be revealed, in January 2023.",
    "Speaks Korean, English and Chinese.",
    "Likes drawing and editing videos.",
    "Her favorite singer is G-Dragon, and her symbol is a butterfly.",
  ] },
  "babymonster/rami": { script: "라미", nationality: korean, city: "Seoul", mbti: "INFJ", source: kp("rami-babymonster-profile"), facts: [
    "Joined YG in August 2018. Her earlier stage name was Haram.",
    "Was a child model.",
    "Was the first member to be revealed, on January 12, 2023.",
    "Helped with the words, music and dance for the group’s 2NE1 tribute stages.",
    "Likes climbing, skiing, skating and badminton.",
    "Looks up to Rosé and Lee Suhyun. Her symbol is a dolphin.",
  ] },
  "babymonster/rora": { script: "로라", nationality: korean, city: "Gangneung", mbti: "ENTP", source: kp("rora-babymonster-profile"), facts: [
    "Was a child model and actress, and performed with U.SSO Girl as U.ha.",
    "Auditioned with “Roller Coaster” by CHUNGHA.",
    "Was the fifth member to be revealed, in January 2023.",
    "Often speaks for the group in interviews.",
    "Plays the piano, and speaks Korean, English and some Chinese.",
    "Likes Harry Potter, cats, chocolate, light purple and butter yellow.",
  ] },
  "babymonster/chiquita": { script: "치키타", nationality: "Thai", city: "Nakhon Ratchasima", mbti: "ISTP", source: kp("chiquita-babymonster-profile-and-facts"), facts: [
    "Danced in the cover group RedRose.",
    "Trained for about one year and nine months, the shortest time in the group.",
    "Was the third member to be revealed, on January 23, 2023.",
    "Has played the flugelhorn since the age of six.",
    "Speaks Thai and English, and is learning Korean.",
    "Collects plushies. Her symbol is a black cat.",
  ] },

  "illit/yunah": { script: "윤아", nationality: korean, city: "Chungju", mbti: "ENFP", source: kp("yunah-illit-profile"), facts: [
    "Joined the group through “R U Next?”, as the last member to be revealed.",
    "Likes cycling, PC games and even ironing clothes.",
    "Her karaoke song is “Bohemian Rhapsody” by Queen.",
    "Can imitate the voice of Crayon Shin-chan.",
    "Likes historical movies. Her favorite drama is “My Love from the Star”.",
    "Her favorite color is pink.",
  ] },
  "illit/minju": { script: "민주", nationality: korean, mbti: "ISTP", source: kp("minju-illit-profile"), facts: [
    "Trained at YG, then at BELIFT LAB from 2021.",
    "Joined the group through “R U Next?”.",
    "Hosted “Music Bank” from October 2024 to January 2026.",
    "Grew up in Namyangju.",
    "Plays the violin.",
    "Likes music, games, typing practice, sky blue and pink. Her nickname is Dumpling.",
  ] },
  "illit/moka": { script: "모카", nationality: "Japanese", city: "Fukuoka", mbti: "ISFP", source: kp("moka-illit-profile"), facts: [
    "Trained with HYBE in Japan from 2020.",
    "Auditioned with “Through the Night” by IU.",
    "Joined the group through “R U Next?”.",
    "Dance is her specialty.",
    "Likes horror movies, cats, light blue and pink. Her favorite dessert is a financier.",
    "The members call her the mother of the group.",
  ] },
  "illit/wonhee": { script: "원희", nationality: korean, mbti: "ISFP", source: kp("wonhee-illit-profile"), facts: [
    "Finished first on “R U Next?”.",
    "Grew up in Busan.",
    "Plays the recorder and Korean instruments such as the danso flute and the small gong.",
    "Likes singing, badminton and making key rings.",
    "Likes summer, blueberry ice cream, sky blue and ivory.",
    "Her nicknames include Axolotl, Stingray and Potato.",
  ] },
  "illit/iroha": { script: "이로하", nationality: "Japanese", city: "Tokyo", mbti: "ISFP", source: kp("iroha-illit-profile"), facts: [
    "Has danced since the age of three.",
    "Was a trainee at JYP.",
    "Joined the group through “R U Next?”.",
    "Likes music, walks and sleeping.",
    "Likes tiramisu, mint chocolate ice cream, cats and “Frozen”.",
    "Her symbol is a turtle, and her nickname is Roha.",
  ] },

  "le-sserafim/chaewon": { script: "김채원", nationality: korean, city: "Seoul", mbti: "ESTP", source: kp("kim-chaewon-le-sserafim-profile"), facts: [
    "Trained at Woollim Entertainment for about 11 months.",
    "Finished tenth on “PRODUCE 48” and debuted in IZ*ONE.",
    "Appeared in Golden Child’s “Let Me” video.",
    "Joined LE SSERAFIM in 2022 with Sakura, who was also in IZ*ONE.",
    "Likes dramas, movies, dance videos and ballads.",
  ] },
  "le-sserafim/sakura": { script: "사쿠라, さくら", nationality: "Japanese", city: "Kagoshima", mbti: "INTP", source: kp("sakura-le-sserafim-profile"), facts: [
    "Joined the Japanese group HKT48 in July 2011 and left it in June 2021.",
    "Was also in AKB48’s Team A, and later in IZ*ONE.",
    "Acted in “Crow’s Blood” and “Majisuka Gakuen 4”.",
    "Helped write the Japanese version of IZ*ONE’s “Secret Story of the Swan”.",
    "Likes drawing and gaming, and can sleep anywhere.",
    "Likes sushi and green tea lattes.",
  ] },
  "le-sserafim/yunjin": { script: "허윤진", nationality: "Korean American", city: "Seoul", mbti: "ENFJ", source: kp("huh-yunjin-le-sserafim-profile"), facts: [
    "Trained for more than four years, including at Pledis.",
    "Reached 26th place on “PRODUCE 48”.",
    "Has helped write several LE SSERAFIM songs.",
    "Released solo songs in 2022 and 2023.",
    "Plays the piano, the guitar and the ukulele, and trained in opera.",
    "Speaks English, and studied French for five years.",
  ] },
  "le-sserafim/kazuha": { script: "카즈하", nationality: "Japanese", city: "Kochi", mbti: "INFJ", source: kp("kazuha-le-sserafim-profile"), facts: [
    "Has danced ballet since the age of three.",
    "Won many junior ballet competitions in Japan and abroad.",
    "Trained at the Bolshoi academy in Moscow.",
    "Speaks Japanese with a local accent.",
    "Likes watching videos and shopping online.",
    "Her symbol is a swan. One nickname is Zuha.",
  ] },
  "le-sserafim/eunchae": { script: "홍은채", nationality: korean, city: "Seoul", mbti: "ISTJ", source: kp("hong-eunchae-le-sserafim-profile"), facts: [
    "Studied at Def Dance Skool for almost two years.",
    "Joined Source Music as a trainee in January 2021.",
    "Hosted “Music Bank” from February 2023 to September 2024.",
    "Likes watching stage performances and eating shows.",
    "Her favorite IZ*ONE songs are “Fiesta” and “Violeta”.",
    "Picked the black cat as her animal. One nickname is Manchae.",
  ] },
};

const translated = { ko, ja };

export const factsAboutGroup = (lang: Lang, group: Group): string[] =>
  (lang === "en" ? undefined : translated[lang].groupFacts[group.slug]) ?? groupFacts[group.slug] ?? [];

export function factsAboutMember(lang: Lang, group: Group, member: Member): MemberFacts | undefined {
  const id = `${group.slug}/${member.slug}`;
  const english = memberFacts[id];
  return english && { ...english, facts: (lang === "en" ? undefined : translated[lang].memberFacts[id]) ?? english.facts };
}
