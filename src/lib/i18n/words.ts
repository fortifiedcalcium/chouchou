import type { Lang } from "./lang";

// Every word of the interface. Facts about groups and members are in names.ts, facts.ko.ts and facts.ja.ts.
// After changing Korean or Japanese text, run `npm run fonts`.

type Born = { year: number; month: number; day: number };
type Day = Pick<Born, "month" | "day">;

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const COUNT = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
const enDay = (d: Day) => `${MONTHS[d.month - 1]} ${d.day}`;
const koDay = (d: Day) => `${d.month}월 ${d.day}일`;
const jaDay = (d: Day) => `${d.month}月${d.day}日`;

const en = {
  tagline: "Meet every member and collect your favorites.",
  home: "Home", groups: "Groups", birthdays: "Birthdays", stickers: "Stickers", poll: "Poll", search: "Search",
  mainMenu: "Main", homeLink: "Chouchou home", language: "Language",
  light: "Light", dark: "Dark", toLight: "Switch to light mode", toDark: "Switch to dark mode",
  account: "My account", signIn: "Sign in", notSaved: "That was not saved. Please check your connection and try again.",
  explore: "Explore", about: "About", privacy: "Privacy", terms: "Terms", footerLinks: (title: string) => `${title} links`,
  fanMade: "Fan-made. Not affiliated with any artist or agency.",
  fanMadeSample: (group: string, agency: string) => `Fan-made sample. Not affiliated with ${group} or ${agency}.`,
  factsFrom: "Facts from",

  groupOfTheWeek: "Group of the week",
  browseGroups: "Browse groups", voteForFavorite: "Vote for your favorite", seeProfiles: "See profiles", voteNow: "Vote now",
  follow: "Follow", following: "Following", collect: "Collect", collected: "Collected", collectSticker: "Collect sticker", remove: "Remove",
  withName: (action: string, name: string) => `${action} ${name}`,
  photo: "Photo", cover: "Cover", photoOf: (name: string) => `Photo of ${name}`, coverOf: (title: string) => `${title} cover`,
  foundEveryone: "You found everyone!", newSticker: "Yay, a new sticker on your sheet!", seeYou: "Aw, see you again soon!",
  born: (b: Born) => `Born ${enDay(b)}, ${b.year}.`, listed: (items: string[]) => items.join(", "), stop: ". ",
  sheetEmpty: "Your sheet is empty", sheetEmptyHint: "Tap Collect to put your favorites on your sheet.",
  mySheet: "My sheet", mySheetCount: (n: number, of: number) => `My sheet, ${n} of ${of}`, openSheet: "Open my sheet",
  releases: "Releases and birthdays", latestRelease: "Latest group release", soloReleases: "Solo releases",
  nextBirthday: "Next birthday", seeCalendar: "See calendar",

  pickGroup: "Pick a group", searchGroups: "Search groups", searchGroup: "Search a group", clearSearch: "Clear search",
  allGroups: "All groups", followingCount: (n: number) => `Following (${n})`, followHint: "Follow a group to find it faster next time.",
  seeMembers: "See members", noGroup: "No group here yet", showAll: "Show all groups", chooseGroup: "Choose a group",
  aboutName: (name: string) => `About ${name}`, moreAbout: (name: string) => `More about ${name}`,

  chooseMember: "Choose a member", previous: (name: string) => `Previous: ${name}`, next: (name: string) => `Next: ${name}`,
  voteFor: (name: string) => `Vote for ${name}`, birthName: "Birth name", alsoWritten: "Also written", birthday: "Birthday", zodiac: "Zodiac sign",
  bornIn: "Born in", place: (city: string | undefined, country: string) => (city ? `${city}, ${country}` : country), nationality: "Nationality",
  mbti: "Personality type", soloLabel: "Solo label", soloRelease: "Solo release",

  day: enDay, shortDay: (d: Day) => `${MONTHS[d.month - 1].slice(0, 3)} ${d.day}`, date: (b: Born) => `${enDay(b)}, ${b.year}`,
  month: (m: number) => MONTHS[m], monthYear: (y: number, m: number) => `${MONTHS[m]} ${y}`, weekdays: "SMTWTFS",
  previousMonth: "Previous month", nextMonth: "Next month", today: "today", birthdayOf: (names: string[]) => `${names.join(" and ")}'s birthday`,
  toGo: (days: number) => (days === 0 ? "It is today!" : days === 1 ? "1 day to go" : `${days} days to go`),
  noBirthdays: (m: number) => `No birthdays in ${MONTHS[m]}.`, allOf: (m: number) => `All of ${MONTHS[m]}`,
  remindMe: "Remind me", reminderOn: "Reminder on", remindAbout: (name: string) => `Remind me about ${name}`, stopReminder: (name: string) => `Turn off reminder for ${name}`,
  comingUp: "Coming up", chooseView: "Choose a view", nextUp: "Next up", monthView: "Month",
  earlier: "Earlier birthdays", later: "Later birthdays", range: (from: string, to: string) => `${from} to ${to}`,

  myStickers: "My stickers", groupStickers: (group: string) => `${group} stickers`, sheetIsEmpty: "Your sheet is empty.",
  haveStickers: (n: number) => (n === 1 ? "You have 1 sticker." : `You have ${n} stickers.`),
  complete: (group: string) => `${group} is complete!`, moreToFinish: (n: number, group: string) => `${COUNT[n] ?? n} more to finish ${group}!`,
  groupSheet: (group: string) => `${group} sheet`, countOf: (n: number, of: number) => `${n} of ${of}`,
  groupSheetEmpty: (group: string) => `Your ${group} sheet is empty`, wakeMe: "Collect your first member to wake me up.", see: (group: string) => `See ${group}`,

  favoritePoll: "Favorite poll", groupPoll: (group: string) => `${group} poll`, whoIsFavorite: (group: string) => `Who is your ${group} favorite?`,
  gotStar: (name: string) => `${name} got your star!`, whoGetsStar: "Who gets your star?", noVotes: "No votes yet. You can be first!",
  pickOne: "Pick one member, then change it anytime.", signInToCount: "Sign in to add your vote to the count.", changedMind: "Changed your mind? Vote for someone else.",
  votes: (n: number) => `${n} ${n === 1 ? "vote" : "votes"}`, vote: "Vote", voted: "Voted", removeVote: "Remove my vote",

  searchAll: "Search groups and members", searchHint: "Group or member name", results: (n: number) => `${n} ${n === 1 ? "result" : "results"}`, group: "Group",
  noStar: "No star found", checkSpelling: "Check the spelling, or try one of these.", seeAllGroups: "See all groups", noPage: "This page does not exist.",

  signInFailed: "Google sign-in did not finish. Please try again.", didNotWork: "That did not work. Please try again.",
  signInWhy: "Keep your stickers, follows and reminders on every device, and make your vote count.",
  signInNotReady: "Sign-in is not ready yet. Your choices are saved in this browser for now.", signInGoogle: "Sign in with Google",
  signInKeeps: "Chouchou keeps only your name, email and account ID from Google. What you already picked in this browser moves to your account.", howWeHandle: "How we handle your data",
  hi: (name: string) => `Hi, ${name}!`, signOut: "Sign out", deleteSure: "Delete your account?", deleteLoses: "Your stickers, follows, reminders and vote will be gone for good.",
  deleteYes: "Yes, delete it", deleteNo: "Keep it", deleteAccount: "Delete my account",

  aboutTitle: "About Chouchou", aboutDescription: "What Chouchou is for: its vision and its mission.",
  aboutMeaning: "Chouchou is French for “the favorite one”.", whoIsYours: "Who is yours?",
  aboutIntro: "Chouchou is a fan-made home for people who love girl groups and boy groups, wherever those groups come from.",
  vision: "Our vision", visionText: "One happy home for every fan and every favorite, from any group in the world.",
  mission: "Our mission", missionText: "To make it easy and fun to meet every member, collect your favorites and cheer for them.",
  care: "What we care about",
  promises: [
    ["Honest votes.", "Every count starts at zero, and each person gets one vote per group."],
    ["Respect for the members.", "We share facts and say where they came from. No rumors and no private lives."],
    ["Room for everyone.", "You can look around and collect without an account, and there are no ads."],
  ],
  partOf: "Chouchou is part of Anthracite Systems.",
};
export type Words = typeof en;

const ko: Words = {
  tagline: "모든 멤버를 만나고 최애를 모아 보세요.",
  home: "홈", groups: "그룹", birthdays: "생일", stickers: "스티커", poll: "투표", search: "검색",
  mainMenu: "주 메뉴", homeLink: "Chouchou 홈", language: "언어",
  light: "라이트", dark: "다크", toLight: "라이트 모드로 바꾸기", toDark: "다크 모드로 바꾸기",
  account: "내 계정", signIn: "로그인", notSaved: "저장하지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.",
  explore: "둘러보기", about: "소개", privacy: "개인정보", terms: "이용약관", footerLinks: (title) => `${title} 링크`,
  fanMade: "팬이 만든 사이트예요. 아티스트나 소속사와는 관련이 없어요.",
  fanMadeSample: (group, agency) => `팬이 만든 샘플이에요. ${group} 및 ${agency}와(과) 관련이 없어요.`,
  factsFrom: "정보 출처:",

  groupOfTheWeek: "이번 주의 그룹",
  browseGroups: "그룹 둘러보기", voteForFavorite: "최애에게 투표하기", seeProfiles: "프로필 보기", voteNow: "투표하기",
  follow: "팔로우", following: "팔로잉", collect: "모으기", collected: "모았어요", collectSticker: "스티커 모으기", remove: "빼기",
  withName: (action, name) => `${name} ${action}`,
  photo: "사진", cover: "커버", photoOf: (name) => `${name} 사진`, coverOf: (title) => `${title} 커버`,
  foundEveryone: "모두 다 모았어요!", newSticker: "야호, 새 스티커가 생겼어요!", seeYou: "아쉬워요, 또 만나요!",
  born: (b) => `${b.year}년 ${koDay(b)}생.`, listed: (items) => items.join(", "), stop: ". ",
  sheetEmpty: "스티커판이 비어 있어요", sheetEmptyHint: "모으기를 눌러 최애를 스티커판에 붙여 보세요.",
  mySheet: "내 스티커판", mySheetCount: (n, of) => `내 스티커판 ${n}/${of}`, openSheet: "스티커판 열기",
  releases: "발매와 생일", latestRelease: "최근 그룹 발매", soloReleases: "솔로 발매",
  nextBirthday: "다음 생일", seeCalendar: "달력 보기",

  pickGroup: "그룹을 골라요", searchGroups: "그룹 검색", searchGroup: "그룹 이름 검색", clearSearch: "검색어 지우기",
  allGroups: "전체 그룹", followingCount: (n) => `팔로잉 (${n})`, followHint: "팔로우하면 다음에 더 빨리 찾을 수 있어요.",
  seeMembers: "멤버 보기", noGroup: "아직 그룹이 없어요", showAll: "전체 그룹 보기", chooseGroup: "그룹 선택",
  aboutName: (name) => `${name} 소개`, moreAbout: (name) => `${name} 더 알아보기`,

  chooseMember: "멤버 선택", previous: (name) => `이전: ${name}`, next: (name) => `다음: ${name}`,
  voteFor: (name) => `${name}에게 투표`, birthName: "본명", alsoWritten: "다른 표기", birthday: "생일", zodiac: "별자리",
  bornIn: "출생지", place: (city, country) => (city ? `${country} ${city}` : country), nationality: "국적",
  mbti: "MBTI", soloLabel: "솔로 레이블", soloRelease: "솔로 발매작",

  day: koDay, shortDay: koDay, date: (b) => `${b.year}년 ${koDay(b)}`,
  month: (m) => `${m + 1}월`, monthYear: (y, m) => `${y}년 ${m + 1}월`, weekdays: "일월화수목금토",
  previousMonth: "이전 달", nextMonth: "다음 달", today: "오늘", birthdayOf: (names) => `${names.join(", ")} 생일`,
  toGo: (days) => (days === 0 ? "바로 오늘이에요!" : `${days}일 남았어요`),
  noBirthdays: (m) => `${m + 1}월에는 생일이 없어요.`, allOf: (m) => `${m + 1}월 전체`,
  remindMe: "알림 받기", reminderOn: "알림 켜짐", remindAbout: (name) => `${name} 생일 알림 받기`, stopReminder: (name) => `${name} 생일 알림 끄기`,
  comingUp: "다가오는 생일", chooseView: "보기 방식 선택", nextUp: "다음 순서", monthView: "월별",
  earlier: "앞 생일 보기", later: "뒤 생일 보기", range: (from, to) => `${from} ~ ${to}`,

  myStickers: "내 스티커", groupStickers: (group) => `${group} 스티커`, sheetIsEmpty: "스티커판이 비어 있어요.",
  haveStickers: (n) => `스티커 ${n}장을 모았어요.`,
  complete: (group) => `${group} 완성!`, moreToFinish: (n, group) => `${group} 완성까지 ${n}장 남았어요!`,
  groupSheet: (group) => `${group} 스티커판`, countOf: (n, of) => `${n}/${of}`,
  groupSheetEmpty: (group) => `${group} 스티커판이 비어 있어요`, wakeMe: "첫 멤버를 모아서 저를 깨워 주세요.", see: (group) => `${group} 보기`,

  favoritePoll: "최애 투표", groupPoll: (group) => `${group} 투표`, whoIsFavorite: (group) => `${group} 최애는 누구예요?`,
  gotStar: (name) => `${name}에게 별을 줬어요!`, whoGetsStar: "누구에게 별을 줄까요?", noVotes: "아직 투표가 없어요. 첫 번째가 되어 보세요!",
  pickOne: "한 명을 골라요. 언제든 바꿀 수 있어요.", signInToCount: "로그인하면 내 표가 집계돼요.", changedMind: "마음이 바뀌었나요? 다른 멤버에게 투표해도 돼요.",
  votes: (n) => `${n}표`, vote: "투표", voted: "투표함", removeVote: "투표 취소",

  searchAll: "그룹과 멤버 검색", searchHint: "그룹 또는 멤버 이름", results: (n) => `결과 ${n}개`, group: "그룹",
  noStar: "별을 못 찾았어요", checkSpelling: "이름을 다시 확인하거나 이 중에서 골라 보세요.", seeAllGroups: "전체 그룹 보기", noPage: "없는 페이지예요.",

  signInFailed: "Google 로그인이 끝나지 않았어요. 다시 시도해 주세요.", didNotWork: "잘 안 됐어요. 다시 시도해 주세요.",
  signInWhy: "스티커, 팔로우, 알림을 모든 기기에서 이어서 보고, 내 표도 집계에 넣어 보세요.",
  signInNotReady: "아직 로그인할 수 없어요. 지금은 고른 내용이 이 브라우저에 저장돼요.", signInGoogle: "Google로 로그인",
  signInKeeps: "Chouchou는 Google에서 이름, 이메일, 계정 ID만 받아요. 이 브라우저에서 고른 내용은 계정으로 옮겨져요.", howWeHandle: "데이터를 다루는 방법",
  hi: (name) => `안녕하세요, ${name}님!`, signOut: "로그아웃", deleteSure: "계정을 삭제할까요?", deleteLoses: "스티커, 팔로우, 알림, 투표가 모두 사라지고 되돌릴 수 없어요.",
  deleteYes: "네, 삭제할게요", deleteNo: "그대로 둘게요", deleteAccount: "내 계정 삭제",

  aboutTitle: "Chouchou 소개", aboutDescription: "Chouchou의 비전과 미션을 소개해요.",
  aboutMeaning: "Chouchou(슈슈)는 프랑스어로 “가장 아끼는 사람”이라는 뜻이에요.", whoIsYours: "당신의 최애는 누구인가요?",
  aboutIntro: "Chouchou는 어느 나라 그룹이든 걸그룹과 보이그룹을 사랑하는 사람들을 위해 팬이 만든 공간이에요.",
  vision: "비전", visionText: "세계 모든 그룹의 팬과 최애가 함께하는 행복한 집.",
  mission: "미션", missionText: "모든 멤버를 만나고, 최애를 모으고, 응원하는 일을 쉽고 즐겁게.",
  care: "우리가 소중히 여기는 것",
  promises: [
    ["정직한 투표.", "모든 집계는 0에서 시작하고, 한 사람이 그룹마다 한 표만 가져요."],
    ["멤버에 대한 존중.", "사실만 전하고 출처를 밝혀요. 소문이나 사생활은 다루지 않아요."],
    ["모두를 위한 자리.", "계정 없이도 둘러보고 모을 수 있고, 광고도 없어요."],
  ],
  partOf: "Chouchou는 Anthracite Systems의 서비스예요.",
};

const ja: Words = {
  tagline: "メンバー全員に出会って、推しを集めよう。",
  home: "ホーム", groups: "グループ", birthdays: "誕生日", stickers: "シール", poll: "投票", search: "検索",
  mainMenu: "メインメニュー", homeLink: "Chouchou ホーム", language: "言語",
  light: "ライト", dark: "ダーク", toLight: "ライトモードに切り替える", toDark: "ダークモードに切り替える",
  account: "マイアカウント", signIn: "ログイン", notSaved: "保存できませんでした。接続を確認して、もう一度お試しください。",
  explore: "見てみる", about: "このサイトについて", privacy: "プライバシー", terms: "利用規約", footerLinks: (title) => `${title}のリンク`,
  fanMade: "ファンが作ったサイトです。アーティストや事務所とは関係ありません。",
  fanMadeSample: (group, agency) => `ファンが作ったサンプルです。${group}および${agency}とは関係ありません。`,
  factsFrom: "情報の出典:",

  groupOfTheWeek: "今週のグループ",
  browseGroups: "グループを見る", voteForFavorite: "推しに投票する", seeProfiles: "プロフィール", voteNow: "投票する",
  follow: "フォロー", following: "フォロー中", collect: "集める", collected: "ゲット済み", collectSticker: "シールを集める", remove: "はずす",
  withName: (action, name) => `${name}: ${action}`,
  photo: "写真", cover: "ジャケット", photoOf: (name) => `${name}の写真`, coverOf: (title) => `${title}のジャケット`,
  foundEveryone: "全員そろいました!", newSticker: "やった、新しいシールが増えたよ!", seeYou: "さみしいな、また会おうね!",
  born: (b) => `${b.year}年${jaDay(b)}生まれ。`, listed: (items) => items.join("、"), stop: "。",
  sheetEmpty: "シール帳は空っぽです", sheetEmptyHint: "「集める」を押して、推しをシール帳に貼ろう。",
  mySheet: "マイシール帳", mySheetCount: (n, of) => `マイシール帳 ${n}/${of}`, openSheet: "シール帳を開く",
  releases: "リリースと誕生日", latestRelease: "グループの最新リリース", soloReleases: "ソロリリース",
  nextBirthday: "次の誕生日", seeCalendar: "カレンダーを見る",

  pickGroup: "グループを選ぼう", searchGroups: "グループを検索", searchGroup: "グループ名で検索", clearSearch: "検索をクリア",
  allGroups: "すべて", followingCount: (n) => `フォロー中 (${n})`, followHint: "フォローすると、次からすぐに見つかります。",
  seeMembers: "メンバー", noGroup: "まだグループがありません", showAll: "すべてのグループを表示", chooseGroup: "グループを選ぶ",
  aboutName: (name) => `${name}について`, moreAbout: (name) => `${name}をもっと知る`,

  chooseMember: "メンバーを選ぶ", previous: (name) => `前: ${name}`, next: (name) => `次: ${name}`,
  voteFor: (name) => `${name}に投票`, birthName: "本名", alsoWritten: "別の表記", birthday: "誕生日", zodiac: "星座",
  bornIn: "出生地", place: (city, country) => (city ? `${country} ${city}` : country), nationality: "国籍",
  mbti: "MBTI", soloLabel: "ソロのレーベル", soloRelease: "ソロ作品",

  day: jaDay, shortDay: jaDay, date: (b) => `${b.year}年${jaDay(b)}`,
  month: (m) => `${m + 1}月`, monthYear: (y, m) => `${y}年${m + 1}月`, weekdays: "日月火水木金土",
  previousMonth: "前の月", nextMonth: "次の月", today: "今日", birthdayOf: (names) => `${names.join("、")}の誕生日`,
  toGo: (days) => (days === 0 ? "今日です!" : `あと${days}日`),
  noBirthdays: (m) => `${m + 1}月の誕生日はありません。`, allOf: (m) => `${m + 1}月の誕生日`,
  remindMe: "お知らせする", reminderOn: "お知らせオン", remindAbout: (name) => `${name}の誕生日をお知らせする`, stopReminder: (name) => `${name}のお知らせをオフにする`,
  comingUp: "もうすぐ誕生日", chooseView: "表示を選ぶ", nextUp: "近い順", monthView: "月ごと",
  earlier: "前の誕生日", later: "後の誕生日", range: (from, to) => `${from}~${to}`,

  myStickers: "マイシール", groupStickers: (group) => `${group}のシール`, sheetIsEmpty: "シール帳は空っぽです。",
  haveStickers: (n) => `シールが${n}枚あります。`,
  complete: (group) => `${group}コンプリート!`, moreToFinish: (n, group) => `${group}コンプリートまであと${n}枚!`,
  groupSheet: (group) => `${group}のシール帳`, countOf: (n, of) => `${n}/${of}`,
  groupSheetEmpty: (group) => `${group}のシール帳は空っぽです`, wakeMe: "最初のメンバーを集めて、起こしてね。", see: (group) => `${group}を見る`,

  favoritePoll: "推し投票", groupPoll: (group) => `${group}の投票`, whoIsFavorite: (group) => `${group}の推しは誰?`,
  gotStar: (name) => `${name}に星を贈りました!`, whoGetsStar: "誰に星を贈る?", noVotes: "まだ投票がありません。一番乗りになろう!",
  pickOne: "1人選んでね。いつでも変えられます。", signInToCount: "ログインすると、あなたの票が集計されます。", changedMind: "気が変わったら、ほかのメンバーに投票できます。",
  votes: (n) => `${n}票`, vote: "投票", voted: "投票済み", removeVote: "投票を取り消す",

  searchAll: "グループとメンバーを検索", searchHint: "グループ名かメンバー名", results: (n) => `${n}件`, group: "グループ",
  noStar: "星が見つかりません", checkSpelling: "つづりを確かめるか、この中から選んでね。", seeAllGroups: "すべてのグループを見る", noPage: "このページは存在しません。",

  signInFailed: "Googleログインが完了しませんでした。もう一度お試しください。", didNotWork: "うまくいきませんでした。もう一度お試しください。",
  signInWhy: "シール、フォロー、お知らせをどの端末でも使えて、あなたの票も集計されます。",
  signInNotReady: "ログインはまだ準備中です。選んだ内容は、今はこのブラウザに保存されます。", signInGoogle: "Googleでログイン",
  signInKeeps: "ChouchouがGoogleから受け取るのは、名前、メールアドレス、アカウントIDだけです。このブラウザで選んだ内容はアカウントに移ります。", howWeHandle: "データの取り扱いについて",
  hi: (name) => `こんにちは、${name}さん!`, signOut: "ログアウト", deleteSure: "アカウントを削除しますか?", deleteLoses: "シール、フォロー、お知らせ、投票はすべて消え、元に戻せません。",
  deleteYes: "はい、削除します", deleteNo: "残しておく", deleteAccount: "アカウントを削除",

  aboutTitle: "Chouchouについて", aboutDescription: "Chouchouのビジョンとミッション。",
  aboutMeaning: "Chouchou(シュシュ)は、フランス語で「お気に入りの人」という意味です。", whoIsYours: "あなたの推しは誰?",
  aboutIntro: "Chouchouは、どこの国のグループでも、ガールズグループとボーイズグループが大好きな人のためにファンが作った場所です。",
  vision: "ビジョン", visionText: "世界中のグループの、すべてのファンと推しのための、しあわせなホーム。",
  mission: "ミッション", missionText: "メンバー全員に出会い、推しを集め、応援することを、もっと簡単に楽しく。",
  care: "大切にしていること",
  promises: [
    ["正直な投票。", "集計は必ずゼロから始まり、1人1グループにつき1票です。"],
    ["メンバーへの敬意。", "事実だけを、出典とともに伝えます。うわさや私生活は扱いません。"],
    ["みんなの居場所。", "アカウントがなくても見たり集めたりできて、広告もありません。"],
  ],
  partOf: "ChouchouはAnthracite Systemsのサービスです。",
};

export const words: Record<Lang, Words> = { en, ko, ja };
