import { everyone, groups, memberId, type Group } from "../data";
import { LANGS, type Lang, type Other } from "./lang";
import { aboutLine, dates, latinValue, type Latin } from "./values";

// The Korean and Japanese side of data.ts. Names use the spellings published in Korea and Japan, checked on 2026-12-25.
// Where Japanese sources disagree on the kanji of a birth name (Koko, Rei), it is written in kana. Never guess a spelling.
// XONARA and BINI have no published spelling yet, so those names stay in Latin letters too.
// Group names stay in Latin letters in every language, as the groups write them. After a change, run `npm run fonts`.

type Pair = [ko: string, ja: string];

/** Stage name, then birth name. */
const people: Record<string, [name: Pair, birthName: Pair]> = {
  "blackpink/jisoo": [["지수", "ジス"], ["김지수", "キム・ジス"]],
  "blackpink/jennie": [["제니", "ジェニー"], ["김제니", "キム・ジェニー"]],
  "blackpink/rose": [["로제", "ロゼ"], ["박채영", "パク・チェヨン"]],
  "blackpink/lisa": [["리사", "リサ"], ["라리사 마노반", "ラリサ・マノバン"]],
  "izna/mai": [["마이", "マイ"], ["토미오카 마이", "富岡茉衣"]],
  "izna/jeemin": [["지민", "ジミン"], ["방지민", "バン・ジミン"]],
  "izna/koko": [["코코", "ココ"], ["나라이 코코", "ならい ここ"]],
  "izna/sarang": [["사랑", "サラン"], ["유사랑", "ユ・サラン"]],
  "izna/jungeun": [["정은", "ジョンウン"], ["최정은", "チェ・ジョンウン"]],
  "izna/saebi": [["세비", "セビ"], ["정세비", "チョン・セビ"]],
  "twice/jihyo": [["지효", "ジヒョ"], ["박지수", "パク・ジス"]],
  "twice/nayeon": [["나연", "ナヨン"], ["임나연", "イム・ナヨン"]],
  "twice/jeongyeon": [["정연", "ジョンヨン"], ["유경완", "ユ・ギョンワン"]],
  "twice/momo": [["모모", "モモ"], ["히라이 모모", "平井もも"]],
  "twice/sana": [["사나", "サナ"], ["미나토자키 사나", "湊﨑紗夏"]],
  "twice/mina": [["미나", "ミナ"], ["묘이 미나", "名井南"]],
  "twice/dahyun": [["다현", "ダヒョン"], ["김다현", "キム・ダヒョン"]],
  "twice/chaeyoung": [["채영", "チェヨン"], ["손채영", "ソン・チェヨン"]],
  "twice/tzuyu": [["쯔위", "ツウィ"], ["저우쯔위", "周子瑜"]],
  "aespa/karina": [["카리나", "カリナ"], ["유지민", "ユ・ジミン"]],
  "aespa/giselle": [["지젤", "ジゼル"], ["우치나가 애리", "内永枝利"]],
  "aespa/winter": [["윈터", "ウィンター"], ["김민정", "キム・ミンジョン"]],
  "aespa/ningning": [["닝닝", "ニンニン"], ["닝이줘", "ニン・イーチュオ"]],
  "ive/yujin": [["유진", "ユジン"], ["안유진", "アン・ユジン"]],
  "ive/gaeul": [["가을", "ガウル"], ["김가을", "キム・ガウル"]],
  "ive/rei": [["레이", "レイ"], ["나오이 레이", "なおい れい"]],
  "ive/wonyoung": [["원영", "ウォニョン"], ["장원영", "チャン・ウォニョン"]],
  "ive/liz": [["리즈", "リズ"], ["김지원", "キム・ジウォン"]],
  "ive/leeseo": [["이서", "イソ"], ["이현서", "イ・ヒョンソ"]],
  "babymonster/ruka": [["루카", "ルカ"], ["카와이 루카", "河井瑠花"]],
  "babymonster/pharita": [["파리타", "パリタ"], ["파리타 분팍디타위욧", "パリタ・ブンパクディータウィヨット"]],
  "babymonster/asa": [["아사", "アサ"], ["에나미 아사", "榎並杏紗"]],
  "babymonster/ahyeon": [["아현", "アヒョン"], ["정아현", "チョン・アヒョン"]],
  "babymonster/rami": [["라미", "ラミ"], ["신하람", "シン・ハラム"]],
  "babymonster/rora": [["로라", "ローラ"], ["이다인", "イ・ダイン"]],
  "babymonster/chiquita": [["치키타", "チキータ"], ["리라차 폰데차피팟", "リラチャ・フォンデチャピファト"]],
  "illit/yunah": [["윤아", "ユナ"], ["노윤아", "ノ・ユナ"]],
  "illit/minju": [["민주", "ミンジュ"], ["박민주", "パク・ミンジュ"]],
  "illit/moka": [["모카", "モカ"], ["사카이 모카", "境萌花"]],
  "illit/wonhee": [["원희", "ウォンヒ"], ["이원희", "イ・ウォンヒ"]],
  "illit/iroha": [["이로하", "イロハ"], ["호카조노 이로하", "外薗彩羽"]],
  "le-sserafim/chaewon": [["채원", "チェウォン"], ["김채원", "キム・チェウォン"]],
  "le-sserafim/sakura": [["사쿠라", "サクラ"], ["미야와키 사쿠라", "宮脇咲良"]],
  "le-sserafim/yunjin": [["윤진", "ユンジン"], ["허윤진", "ホ・ユンジン"]],
  "le-sserafim/kazuha": [["카즈하", "カズハ"], ["나카무라 카즈하", "中村一葉"]],
  "le-sserafim/eunchae": [["은채", "ウンチェ"], ["홍은채", "ホン・ウンチェ"]],
  "rescene/woni": [["원이", "ウォニ"], ["정원이", "チョン・ウォニ"]],
  "rescene/liv": [["리브", "リブ"], ["진경은", "ジン・ギョンウン"]],
  "rescene/minami": [["미나미", "ミナミ"], ["이토 미나미", "いとう みなみ"]],
  "rescene/may": [["메이", "メイ"], ["이예빈", "イ・イェビン"]],
  "rescene/zena": [["제나", "ゼナ"], ["김가영", "キム・ガヨン"]],
  "hearts2hearts/jiwoo": [["지우", "ジウ"], ["최지우", "チェ・ジウ"]],
  "hearts2hearts/carmen": [["카르멘", "カルメン"], ["뇨만 아유 카르메니타", "ニョマン・アユ・カルメニータ"]],
  "hearts2hearts/yuha": [["유하", "ユハ"], ["유하람", "ユ・ハラム"]],
  "hearts2hearts/stella": [["스텔라", "ステラ"], ["김다현", "キム・ダヒョン"]],
  "hearts2hearts/juun": [["주은", "ジュウン"], ["김주은", "キム・ジュウン"]],
  "hearts2hearts/a-na": [["에이나", "エイナ"], ["노유나", "ノ・ユナ"]],
  "hearts2hearts/ian": [["이안", "イアン"], ["정이안", "チョン・イアン"]],
  "hearts2hearts/ye-on": [["예온", "イェオン"], ["김나연", "キム・ナヨン"]],
  "bts/rm": [["RM", "RM"], ["김남준", "キム・ナムジュン"]],
  "bts/jin": [["진", "ジン"], ["김석진", "キム・ソクジン"]],
  "bts/suga": [["슈가", "SUGA"], ["민윤기", "ミン・ユンギ"]],
  "bts/j-hope": [["제이홉", "J-HOPE"], ["정호석", "チョン・ホソク"]],
  "bts/jimin": [["지민", "ジミン"], ["박지민", "パク・ジミン"]],
  "bts/v": [["뷔", "V"], ["김태형", "キム・テヒョン"]],
  "bts/jung-kook": [["정국", "ジョングク"], ["전정국", "チョン・ジョングク"]],
  "stray-kids/bang-chan": [["방찬", "バンチャン"], ["크리스토퍼 찬 방", "バン・チャン"]],
  "stray-kids/lee-know": [["리노", "リノ"], ["이민호", "イ・ミンホ"]],
  "stray-kids/changbin": [["창빈", "チャンビン"], ["서창빈", "ソ・チャンビン"]],
  "stray-kids/hyunjin": [["현진", "ヒョンジン"], ["황현진", "ファン・ヒョンジン"]],
  "stray-kids/han": [["한", "ハン"], ["한지성", "ハン・ジソン"]],
  "stray-kids/felix": [["필릭스", "フィリックス"], ["이용복", "イ・ヨンボク"]],
  "stray-kids/seungmin": [["승민", "スンミン"], ["김승민", "キム・スンミン"]],
  "stray-kids/in": [["아이엔", "アイエン"], ["양정인", "ヤン・ジョンイン"]],
  "txt/soobin": [["수빈", "スビン"], ["최수빈", "チェ・スビン"]],
  "txt/yeonjun": [["연준", "ヨンジュン"], ["최연준", "チェ・ヨンジュン"]],
  "txt/beomgyu": [["범규", "ボムギュ"], ["최범규", "チェ・ボムギュ"]],
  "txt/taehyun": [["태현", "テヒョン"], ["강태현", "カン・テヒョン"]],
  "txt/hueningkai": [["휴닝카이", "ヒュニンカイ"], ["카이 카말 휴닝", "カイ・カマル・ヒュニン"]],
  "enhypen/jungwon": [["정원", "ジョンウォン"], ["양정원", "ヤン・ジョンウォン"]],
  "enhypen/jay": [["제이", "ジェイ"], ["박종성", "パク・ジョンソン"]],
  "enhypen/jake": [["제이크", "ジェイク"], ["심재윤", "シム・ジェユン"]],
  "enhypen/sunghoon": [["성훈", "ソンフン"], ["박성훈", "パク・ソンフン"]],
  "enhypen/sunoo": [["선우", "ソヌ"], ["김선우", "キム・ソヌ"]],
  "enhypen/ni-ki": [["니키", "ニキ"], ["니시무라 리키", "西村力"]],
  "ateez/hongjoong": [["홍중", "ホンジュン"], ["김홍중", "キム・ホンジュン"]],
  "ateez/seonghwa": [["성화", "ソンファ"], ["박성화", "パク・ソンファ"]],
  "ateez/yunho": [["윤호", "ユンホ"], ["정윤호", "チョン・ユンホ"]],
  "ateez/yeosang": [["여상", "ヨサン"], ["강여상", "カン・ヨサン"]],
  "ateez/san": [["산", "サン"], ["최산", "チェ・サン"]],
  "ateez/mingi": [["민기", "ミンギ"], ["송민기", "ソン・ミンギ"]],
  "ateez/wooyoung": [["우영", "ウヨン"], ["정우영", "チョン・ウヨン"]],
  "ateez/jongho": [["종호", "ジョンホ"], ["최종호", "チェ・ジョンホ"]],
  "bigbang/g-dragon": [["지드래곤", "G-DRAGON"], ["권지용", "クォン・ジヨン"]],
  "bigbang/taeyang": [["태양", "SOL"], ["동영배", "トン・ヨンベ"]],
  "bigbang/daesung": [["대성", "D-LITE"], ["강대성", "カン・デソン"]],
  "cortis/martin": [["마틴", "マーティン"], ["마틴 에드워즈", "マーティン・エドワーズ"]],
  "cortis/james": [["제임스", "ジェームス"], ["조우범", "趙雨凡"]],
  "cortis/juhoon": [["주훈", "ジュフン"], ["김주훈", "キム・ジュフン"]],
  "cortis/seonghyeon": [["성현", "ソンヒョン"], ["엄성현", "オム・ソンヒョン"]],
  "cortis/keonho": [["건호", "ゴンホ"], ["안건호", "アン・ゴンホ"]],
  "seventeen/s-coups": [["에스쿱스", "エスクプス"], ["최승철", "チェ・スンチョル"]],
  "seventeen/jeonghan": [["정한", "ジョンハン"], ["윤정한", "ユン・ジョンハン"]],
  "seventeen/joshua": [["조슈아", "ジョシュア"], ["홍지수", "ホン・ジス"]],
  "seventeen/jun": [["준", "ジュン"], ["문준휘", "文俊輝"]],
  "seventeen/hoshi": [["호시", "ホシ"], ["권순영", "クォン・スニョン"]],
  "seventeen/wonwoo": [["원우", "ウォヌ"], ["전원우", "チョン・ウォヌ"]],
  "seventeen/woozi": [["우지", "ウジ"], ["이지훈", "イ・ジフン"]],
  "seventeen/the8": [["디에잇", "ディエイト"], ["서명호", "徐明浩"]],
  "seventeen/mingyu": [["민규", "ミンギュ"], ["김민규", "キム・ミンギュ"]],
  "seventeen/dk": [["도겸", "ドギョム"], ["이석민", "イ・ソクミン"]],
  "seventeen/seungkwan": [["승관", "スングァン"], ["부승관", "ブ・スングァン"]],
  "seventeen/vernon": [["버논", "バーノン"], ["최한솔", "チェ・ハンソル"]],
  "seventeen/dino": [["디노", "ディノ"], ["이찬", "イ・チャン"]],
};

/** How Koreans may type a group's name in search. */
export const hangulNames: Record<string, string> = {
  blackpink: "블랙핑크", izna: "이즈나", twice: "트와이스", aespa: "에스파", ive: "아이브", babymonster: "베이비몬스터", illit: "아일릿", "le-sserafim": "르세라핌",
  rescene: "리센느", bts: "방탄소년단", "stray-kids": "스트레이 키즈", txt: "투모로우바이투게더", hearts2hearts: "하츠투하츠", enhypen: "엔하이픈", ateez: "에이티즈", bigbang: "빅뱅", cortis: "코르티스", seventeen: "세븐틴",
};

/** Words that repeat across members, by their English text in lower case. */
const values: Record<string, Pair> = {
  leader: ["리더", "リーダー"], center: ["센터", "センター"], visual: ["비주얼", "ビジュアル"], "youngest member": ["막내", "マンネ(最年少)"],
  vocalist: ["보컬", "ボーカル"], "main vocalist": ["메인보컬", "メインボーカル"], "lead vocalist": ["리드보컬", "リードボーカル"], "sub-vocalist": ["서브보컬", "サブボーカル"],
  rapper: ["래퍼", "ラッパー"], "main rapper": ["메인래퍼", "メインラッパー"], "lead rapper": ["리드래퍼", "リードラッパー"], "sub-rapper": ["서브래퍼", "サブラッパー"],
  dancer: ["댄서", "ダンサー"], "main dancer": ["메인댄서", "メインダンサー"], "lead dancer": ["리드댄서", "リードダンサー"], producer: ["프로듀서", "プロデューサー"],

  capricorn: ["염소자리", "やぎ座"], aquarius: ["물병자리", "みずがめ座"], pisces: ["물고기자리", "うお座"], aries: ["양자리", "おひつじ座"],
  taurus: ["황소자리", "おうし座"], gemini: ["쌍둥이자리", "ふたご座"], cancer: ["게자리", "かに座"], leo: ["사자자리", "しし座"],
  virgo: ["처녀자리", "おとめ座"], libra: ["천칭자리", "てんびん座"], scorpio: ["전갈자리", "さそり座"], sagittarius: ["사수자리", "いて座"],

  indonesia: ["인도네시아", "インドネシア"], "south korea": ["대한민국", "韓国"], philippines: ["필리핀", "フィリピン"], japan: ["일본", "日本"], thailand: ["태국", "タイ"], china: ["중국", "中国"], taiwan: ["대만", "台湾"],
  "new zealand": ["뉴질랜드", "ニュージーランド"], "united states": ["미국", "アメリカ"], australia: ["호주", "オーストラリア"],
  indonesian: ["인도네시아", "インドネシア"], "south korean": ["대한민국", "韓国"], filipino: ["필리핀", "フィリピン"], japanese: ["일본", "日本"], thai: ["태국", "タイ"], chinese: ["중국", "中国"], taiwanese: ["대만", "台湾"],
  "south korean and new zealander": ["대한민국, 뉴질랜드", "韓国、ニュージーランド"], "japanese and korean": ["일본, 대한민국", "日本、韓国"], "korean american": ["한국계 미국인", "韓国系アメリカ人"], "korean canadian": ["한국계 캐나다인", "韓国系カナダ人"], "korean australian": ["한국계 호주인", "韓国系オーストラリア人"],

  gunpo: ["군포", "軍浦"], seongnam: ["성남", "城南"], auckland: ["오클랜드", "オークランド"], "buriram province": ["부리람주", "ブリーラム県"],
  "gotō, nagasaki": ["나가사키현 고토시", "長崎県五島市"], busan: ["부산", "釜山"], incheon: ["인천", "仁川"], seoul: ["서울", "ソウル"], guri: ["구리", "九里"], suwon: ["수원", "水原"],
  "kyōtanabe": ["교타나베", "京田辺"], osaka: ["오사카", "大阪"], "san antonio, texas": ["텍사스주 샌안토니오", "テキサス州サンアントニオ"], tainan: ["타이난", "台南"], harbin: ["하얼빈", "ハルビン"],
  daejeon: ["대전", "大田"], nagoya: ["나고야", "名古屋"], jeju: ["제주", "済州"], "yamaguchi prefecture": ["야마구치현", "山口県"], bangkok: ["방콕", "バンコク"], tokyo: ["도쿄", "東京"],
  chuncheon: ["춘천", "春川"], gangneung: ["강릉", "江陵"], "nakhon ratchasima": ["나콘랏차시마", "ナコーンラーチャシーマー"], chungju: ["충주", "忠州"], fukuoka: ["후쿠오카", "福岡"],
  ilsan: ["일산", "一山"], anyang: ["안양", "安養"], daegu: ["대구", "大邱"], gwangju: ["광주", "光州"], gimpo: ["김포", "金浦"], yongin: ["용인", "龍仁"], ansan: ["안산", "安山"], cheonan: ["천안", "天安"],
  okayama: ["오카야마", "岡山"], sydney: ["시드니", "シドニー"], hawaii: ["하와이", "ハワイ"], "seattle, washington": ["워싱턴주 시애틀", "ワシントン州シアトル"],
  geoje: ["거제", "巨済"], goyang: ["고양", "高陽"], gyeongju: ["경주", "慶州"], chiba: ["지바", "千葉"], "cebu city": ["세부시", "セブ市"],
  jinju: ["진주", "晋州"], pohang: ["포항", "浦項"], namhae: ["남해", "南海"], uijeongbu: ["의정부", "議政府"], changwon: ["창원", "昌原"], iksan: ["익산", "益山"],
  "los angeles, california": ["캘리포니아주 로스앤젤레스", "カリフォルニア州ロサンゼルス"], "new york": ["뉴욕", "ニューヨーク"], shenzhen: ["선전", "深圳"], liaoning: ["랴오닝성", "遼寧省"],
  "denpasar, bali": ["발리 덴파사르", "バリ島デンパサール"], wonju: ["원주", "原州"], yangsan: ["양산", "梁山"],
  kagoshima: ["가고시마", "鹿児島"], kochi: ["고치", "高知"],

  "mini-album, 2026": ["미니 앨범, 2026", "ミニアルバム、2026年"], "digital single, 2026": ["디지털 싱글, 2026", "デジタルシングル、2026年"], "single, 2026": ["싱글, 2026", "シングル、2026年"], "best album, 2026": ["베스트 앨범, 2026", "ベストアルバム、2026年"],
  "japanese mini-album, 2026": ["일본 미니 앨범, 2026", "日本ミニアルバム、2026年"], "ep, 2026": ["EP, 2026", "EP、2026年"], "single album, 2026": ["싱글 앨범, 2026", "シングルアルバム、2026年"],
};

const abouts: Record<string, Pair> = {
  blackpink: ["멤버는 4명, 2016년 8월 8일에 데뷔했어요. 팬덤 이름은 블링크(BLINK)예요.", "メンバーは4人、2016年8月8日にデビュー。ファンの名前はBLINKです。"],
  izna: ["멤버는 6명, 2024년 11월 25일에 데뷔했어요. 팬덤 이름은 나야(naya)예요.", "メンバーは6人、2024年11月25日にデビュー。ファンの名前はnayaです。"],
  twice: ["멤버는 9명, 2015년 10월 20일에 데뷔했어요. 팬덤 이름은 원스(ONCE)예요.", "メンバーは9人、2015年10月20日にデビュー。ファンの名前はONCEです。"],
  aespa: ["멤버는 4명, 2020년 11월 17일에 데뷔했어요. 팬덤 이름은 마이(MY)예요.", "メンバーは4人、2020年11月17日にデビュー。ファンの名前はMYです。"],
  ive: ["멤버는 6명, 2021년 12월 1일에 데뷔했어요. 팬덤 이름은 다이브(DIVE)예요.", "メンバーは6人、2021年12月1日にデビュー。ファンの名前はDIVEです。"],
  babymonster: ["멤버는 7명, 2023년 11월 27일에 데뷔했어요. 팬덤 이름은 MONSTIEZ예요.", "メンバーは7人、2023年11月27日にデビュー。ファンの名前はMONSTIEZです。"],
  illit: ["멤버는 5명, 2024년 3월 25일에 데뷔했어요. 팬덤 이름은 글릿(GLLIT)이에요.", "メンバーは5人、2024年3月25日にデビュー。ファンの名前はGLLITです。"],
  "le-sserafim": ["멤버는 5명, 2022년 5월 2일에 데뷔했어요. 팬덤 이름은 피어나(FEARNOT)예요.", "メンバーは5人、2022年5月2日にデビュー。ファンの名前はFEARNOTです。"],
  xonara: ["멤버는 7명, 2026년 5월 15일에 데뷔했어요. 팬덤 이름은 XORA예요.", "メンバーは7人、2026年5月15日にデビュー。ファンの名前はXORAです。"],
  rescene: ["멤버는 5명, 2024년 3월 26일에 데뷔했어요. 팬덤 이름은 리마인(REMINE)이에요.", "メンバーは5人、2024年3月26日にデビュー。ファンの名前はREMINEです。"],
  bini: ["멤버는 8명, 2021년 6월 11일에 데뷔했어요. 팬덤 이름은 BLOOM이에요.", "メンバーは8人、2021年6月11日にデビュー。ファンの名前はBLOOMです。"],
  hearts2hearts: ["멤버는 8명, 2025년 2월 24일에 데뷔했어요. 팬덤 이름은 하츄(S2U)예요.", "メンバーは8人、2025年2月24日にデビュー。ファンの名前はS2Uです。"],
  bts: ["멤버는 7명, 2013년 6월 13일에 데뷔했어요. 팬덤 이름은 아미(ARMY)예요.", "メンバーは7人、2013年6月13日にデビュー。ファンの名前はARMYです。"],
  "stray-kids": ["멤버는 8명, 2018년 3월 25일에 데뷔했어요. 팬덤 이름은 스테이(STAY)예요.", "メンバーは8人、2018年3月25日にデビュー。ファンの名前はSTAYです。"],
  txt: ["멤버는 5명, 2019년 3월 4일에 데뷔했어요. 팬덤 이름은 모아(MOA)예요.", "メンバーは5人、2019年3月4日にデビュー。ファンの名前はMOAです。"],
  enhypen: ["멤버는 6명, 2020년 11월 30일에 데뷔했어요. 팬덤 이름은 엔진(ENGENE)이에요.", "メンバーは6人、2020年11月30日にデビュー。ファンの名前はENGENEです。"],
  ateez: ["멤버는 8명, 2018년 10월 24일에 데뷔했어요. 팬덤 이름은 에이티니(ATINY)예요.", "メンバーは8人、2018年10月24日にデビュー。ファンの名前はATINYです。"],
  bigbang: ["멤버는 3명, 2006년 8월 19일에 데뷔했어요. 팬덤 이름은 VIP예요.", "メンバーは3人、2006年8月19日にデビュー。ファンの名前はVIPです。"],
  cortis: ["멤버는 5명, 2025년 8월 18일에 데뷔했어요. 팬덤 이름은 코어(COER)예요.", "メンバーは5人、2025年8月18日にデビュー。ファンの名前はCOERです。"],
  seventeen: ["멤버는 13명, 2015년 5월 26일에 데뷔했어요. 팬덤 이름은 캐럿(CARAT)이에요.", "メンバーは13人、2015年5月26日にデビュー。ファンの名前はCARATです。"],
};

const asian = (lang: Other): lang is "ko" | "ja" => lang === "ko" || lang === "ja";
/** Only Korean and Japanese write names in their own letters. */
const pick = (lang: Other, pair: Pair | undefined) => (asian(lang) ? pair?.[lang === "ko" ? 0 : 1] : undefined);

/** A repeated word in the visitor's language. Anything without a translation stays in English. */
export const valueIn = <T extends string | undefined>(lang: Lang, value: T): T => (lang === "en" || !value ? value : (((asian(lang) ? pick(lang, values[value.toLowerCase()]) : latinValue(lang, value)) ?? value) as T));

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** Reads the debut and the fans' name from the English line, so a group is described in one place only. */
function aboutIn(lang: Latin, g: Group) {
  const [, month, day, year, fans] = /debuted on (\w+) (\d+), (\d+)\. Their fans are called (.+)\.$/.exec(g.about) ?? [];
  return fans && aboutLine[lang](g.members.length, dates[lang]({ year: +year, month: MONTHS.indexOf(month) + 1, day: +day }), fans);
}

const translate = (lang: Other): Group[] =>
  groups.map((g) => ({
    ...g,
    about: (asian(lang) ? pick(lang, abouts[g.slug]) : aboutIn(lang, g)) || g.about,
    release: { ...g.release, detail: valueIn(lang, g.release.detail) },
    members: g.members.map((m) => {
      const known = people[memberId(g, m)];
      return {
        ...m, name: pick(lang, known?.[0]) ?? m.name, birthName: pick(lang, known?.[1]) ?? m.birthName,
        positions: m.positions.map((p) => valueIn(lang, p)), zodiac: valueIn(lang, m.zodiac), country: valueIn(lang, m.country),
      };
    }),
  }));

const byLang = <T,>(make: (lang: Lang) => T) => Object.fromEntries(LANGS.map((lang) => [lang, make(lang)])) as Record<Lang, T>;
const all = byLang((lang) => (lang === "en" ? groups : translate(lang)));
const crowds = byLang((lang) => (lang === "en" ? everyone : all[lang].flatMap((group) => group.members.map((member) => ({ group, member })))));

/** Groups and members with their names and facts in one language. Slugs and saved choices are the same in all of them. */
export const groupsIn = (lang: Lang) => all[lang];
export const everyoneIn = (lang: Lang) => crowds[lang];
export const findGroupIn = (lang: Lang, slug: string) => all[lang].find((g) => g.slug === slug);

/** Every spelling of a member's name, so search works in any language. */
export const spellings = (id: string, english: string) => [english, ...(people[id]?.[0] ?? [])];
