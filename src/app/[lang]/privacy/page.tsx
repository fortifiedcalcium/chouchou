import { Link } from "@/components/lang";
import { pageMetadata } from "@/components/shell";
import type { Lang } from "@/lib/i18n/lang";
import { words } from "@/lib/i18n/words";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props) {
  const lang = (await params).lang as Lang;
  return pageMetadata(lang, "/privacy", words[lang].privacy);
}

// Keep this true, in all three languages. If the site starts to store or send something new, say so here first.
const text: Record<Lang, React.ReactNode> = {
  en: (
    <>
      <h1 className="title">Privacy</h1>
      <p className="muted">Last updated December 25, 2026</p>
      <p>Chouchou is a fan-made site for following girl groups and boy groups. You can use it without an account. This page says what it keeps and why.</p>

      <h2 className="subtitle">Without an account</h2>
      <p>Your stickers, follows, reminders, poll picks, language, light or dark setting and the notices you closed are saved in your own browser. They are not sent to us. Clearing your browser data removes them.</p>
      <p>The calendar file for birthdays is made in your browser. If you tap a Google Calendar link, Google opens with that birthday filled in.</p>

      <h2 className="subtitle">When you sign in with Google</h2>
      <p>We save this so your choices follow you to every device:</p>
      <ul>
        <li>your name, your email address and the ID number Google gives your account</li>
        <li>your stickers, follows, reminders, poll votes and cheers</li>
        <li>if you make a fan card: your nickname, your animal, its color and outfit, the favorite and the line you picked, your friends, friend requests and anyone you block</li>
        <li>if you apply to help: the role, what you can help with, your languages, your message, when you sent it and whether we would like you to join</li>
        <li>if you join the team: your role, since when, the nicknames you hide as a moderator, and the photos, texts and links you send as a contributor</li>
        <li>when you signed in, and until when you stay signed in</li>
      </ul>
      <p>We do not keep your Google photo, and we never see your Google password. We cannot read your Gmail, contacts or anything else in your Google account.</p>
      <p>Other visitors see only the total number of votes and cheers, never who sent them. Beside the cheers we show the animals of the latest fans, without nicknames.</p>
      <p>Only the site owner reads applications to help, and uses your email address to answer. You can change yours or take it back on <Link href="/apply">the application page</Link>. The site owner also sees who is on the team and what contributors send, with their email address. An accepted photo or fact can show on the site, without your name.</p>

      <h2 className="subtitle">Your fan card</h2>
      <p>A fan card is private until you choose to share it. While you share it, anyone who has your card, QR code or link can see your nickname, your animal with its color and outfit, the favorite and the line you picked, the groups you follow and the stickers you collected. They never see your real name, email, votes, cheers or reminders.</p>
      <p>The QR code holds only a link with a random code. If you ask someone to be friends, they see your nickname and your animal with its outfit, even if your card is private. Friends keep seeing those until one of you removes the other. The site owner and our moderators can see nicknames and hide ones that break the rules. Moderators see only the nickname and the animal.</p>
      <p>On <Link href="/fan">your fan card</Link> you can stop sharing, get a new code, block someone or delete the card. Pictures of your card that you already gave to others stay with them, but the old code stops working.</p>

      <h2 className="subtitle">Cookies</h2>
      <p>We use cookies only for signing in and staying signed in. There are no ads and no tracking cookies.</p>

      <h2 className="subtitle">Counting visits</h2>
      <p>Cloudflare Web Analytics counts visits, with or without an account, so we know which pages people like. It notes the page, how fast it loaded, the country, the kind of device and browser, and the site that led you here. It uses no cookies and does not try to recognize you. Cloudflare discards your IP address after receiving the count. We see only totals, and we do not connect them to your account.</p>

      <h2 className="subtitle">Who else is involved</h2>
      <p>We do not sell your information or share it for advertising. Google handles the sign-in. Cloudflare runs the site and stores its data for us. Like any web host, it handles technical details of each visit, such as your IP address, and we can see short-lived technical logs to fix problems.</p>

      <h2 className="subtitle">Deleting your data</h2>
      <p>Open <Link href="/account">your account</Link> and choose Delete my account. Your name, email, choices, votes, cheers, fan card, friends, application, team role and what you sent as a contributor are removed from the site right away. Photos and facts we already accepted stay on the site. Copies in automatic backups can remain for up to 30 days. You can also remove Chouchou from the connected apps in your Google account.</p>

      <h2 className="subtitle">Changes</h2>
      <p>If what we keep changes, we will update this page and its date.</p>
    </>
  ),
  ko: (
    <>
      <h1 className="title">개인정보</h1>
      <p className="muted">최종 수정일 2026년 12월 25일</p>
      <p>Chouchou는 걸그룹과 보이그룹을 응원하기 위해 팬이 만든 사이트예요. 계정 없이도 쓸 수 있어요. 이 페이지에서는 무엇을 왜 보관하는지 알려 드려요.</p>

      <h2 className="subtitle">계정이 없을 때</h2>
      <p>스티커, 팔로우, 알림, 투표 선택, 언어, 라이트 또는 다크 설정, 닫은 공지는 사용 중인 브라우저에 저장돼요. 저희에게 전송되지 않아요. 브라우저 데이터를 지우면 함께 사라져요.</p>
      <p>생일 캘린더 파일은 브라우저 안에서 만들어져요. Google 캘린더 링크를 누르면 그 생일이 입력된 상태로 Google이 열려요.</p>

      <h2 className="subtitle">Google로 로그인할 때</h2>
      <p>어느 기기에서든 선택한 내용을 이어서 볼 수 있도록 다음 정보를 저장해요.</p>
      <ul>
        <li>이름, 이메일 주소, Google이 계정에 부여한 ID 번호</li>
        <li>스티커, 팔로우, 알림, 투표, 응원</li>
        <li>팬 카드를 만들었다면 닉네임, 동물, 색과 소품, 골라 둔 최애와 한마디, 친구, 친구 신청, 차단한 사람</li>
        <li>팀에 지원했다면 역할, 도울 수 있는 일, 언어, 쓴 글, 보낸 때, 함께할지에 대한 운영자의 표시</li>
        <li>팀원이 되었다면 역할, 시작한 때, 운영진으로서 가린 닉네임, 기여자로서 보낸 사진, 글, 링크</li>
        <li>로그인한 시각과 로그인이 유지되는 기한</li>
      </ul>
      <p>Google 프로필 사진은 보관하지 않고, Google 비밀번호는 볼 수 없어요. Gmail, 연락처 등 Google 계정의 다른 내용도 읽을 수 없어요.</p>
      <p>다른 방문자에게는 전체 투표수와 응원 수만 보이고, 누가 보냈는지는 보이지 않아요. 응원 옆에는 최근에 응원한 팬들의 동물만 닉네임 없이 보여요.</p>
      <p>지원서는 사이트 운영자만 읽고, 답장을 보낼 때 이메일 주소를 써요. <Link href="/apply">지원 페이지</Link>에서 고치거나 취소할 수 있어요. 사이트 운영자는 누가 팀원인지, 기여자가 무엇을 보냈는지도 이메일 주소와 함께 볼 수 있어요. 채택된 사진이나 정보는 이름 없이 사이트에 보일 수 있어요.</p>

      <h2 className="subtitle">팬 카드</h2>
      <p>팬 카드는 직접 공유하기 전까지 비공개예요. 공유하는 동안에는 카드, QR 코드, 링크를 가진 사람이 닉네임, 색과 소품으로 꾸민 동물, 골라 둔 최애와 한마디, 팔로우한 그룹, 모은 스티커를 볼 수 있어요. 실명, 이메일, 투표, 응원, 알림은 절대 보이지 않아요.</p>
      <p>QR 코드에는 무작위 코드가 들어간 링크만 있어요. 친구 신청을 하면 카드가 비공개여도 상대에게 닉네임과 꾸민 동물이 보여요. 친구에게는 둘 중 한 명이 친구를 삭제할 때까지 계속 보여요. 사이트 운영자와 운영진은 닉네임을 볼 수 있고, 규칙에 맞지 않으면 가릴 수 있어요. 운영진에게는 닉네임과 동물만 보여요.</p>
      <p><Link href="/fan">내 팬 카드</Link>에서 공유를 멈추거나, 새 코드를 받거나, 다른 사람을 차단하거나, 카드를 삭제할 수 있어요. 이미 다른 사람에게 준 카드 이미지는 그 사람에게 남지만, 이전 코드는 작동하지 않아요.</p>

      <h2 className="subtitle">쿠키</h2>
      <p>쿠키는 로그인하고 로그인 상태를 유지하는 데만 써요. 광고도, 추적 쿠키도 없어요.</p>

      <h2 className="subtitle">방문 수 세기</h2>
      <p>어떤 페이지가 인기 있는지 알기 위해, 계정이 있든 없든 Cloudflare Web Analytics로 방문 수를 세요. 방문한 페이지, 열리는 속도, 국가, 기기와 브라우저 종류, 어느 사이트에서 왔는지를 기록해요. 쿠키를 쓰지 않고, 누구인지 알아내려고 하지 않아요. Cloudflare는 기록을 받은 뒤 IP 주소를 버려요. 저희는 합계만 볼 수 있고, 계정과 연결하지 않아요.</p>

      <h2 className="subtitle">함께하는 회사</h2>
      <p>저희는 정보를 팔거나 광고 목적으로 공유하지 않아요. 로그인은 Google이 처리해요. 사이트 운영과 데이터 보관은 Cloudflare가 맡아요. 다른 웹 호스팅 회사처럼 Cloudflare도 IP 주소 등 방문에 관한 기술 정보를 처리하고, 저희는 문제를 고치기 위해 짧은 기간만 남는 기술 기록을 볼 수 있어요.</p>

      <h2 className="subtitle">데이터 삭제</h2>
      <p><Link href="/account">내 계정</Link>에서 ‘내 계정 삭제’를 누르세요. 이름, 이메일, 선택한 내용, 투표, 응원, 팬 카드, 친구, 지원서, 팀 역할, 기여자로서 보낸 자료가 사이트에서 바로 삭제돼요. 이미 채택된 사진과 정보는 사이트에 남아요. 자동 백업에는 최대 30일 동안 사본이 남을 수 있어요. Google 계정의 연결된 앱 목록에서 Chouchou를 삭제할 수도 있어요.</p>

      <h2 className="subtitle">변경</h2>
      <p>보관하는 정보가 바뀌면 이 페이지와 날짜를 고칠게요.</p>
    </>
  ),
  ja: (
    <>
      <h1 className="title">プライバシー</h1>
      <p className="muted">最終更新日 2026年12月25日</p>
      <p>Chouchouは、ガールズグループとボーイズグループを応援するためにファンが作ったサイトです。アカウントがなくても使えます。このページでは、何をなぜ保存するのかを説明します。</p>

      <h2 className="subtitle">アカウントがない場合</h2>
      <p>シール、フォロー、お知らせ、投票の選択、言語、ライトまたはダークの設定、閉じたお知らせの記録は、お使いのブラウザに保存されます。私たちには送信されません。ブラウザのデータを消去すると、一緒に消えます。</p>
      <p>誕生日のカレンダーファイルは、ブラウザの中で作られます。Googleカレンダーのリンクを押すと、その誕生日が入力された状態でGoogleが開きます。</p>

      <h2 className="subtitle">Googleでログインした場合</h2>
      <p>どの端末でも続きから使えるように、次の情報を保存します。</p>
      <ul>
        <li>名前、メールアドレス、Googleがアカウントに付けたID番号</li>
        <li>シール、フォロー、お知らせ、投票、応援</li>
        <li>ファンカードを作った場合は、ニックネーム、動物、色と小物、選んだ推しとひとこと、友だち、友だち申請、ブロックした人</li>
        <li>チームに応募した場合は、役割、手伝えること、言語、書いた内容、送った日時、お願いするかどうかの運営者のメモ</li>
        <li>チームに入った場合は、役割、始めた日時、モデレーターとして非表示にしたニックネーム、協力スタッフとして送った写真、文章、リンク</li>
        <li>ログインした日時と、ログインが続く期限</li>
      </ul>
      <p>Googleのプロフィール写真は保存しません。Googleのパスワードを見ることもありません。Gmailや連絡先など、Googleアカウントのほかの内容を読むこともできません。</p>
      <p>ほかの人に見えるのは投票と応援の合計数だけで、誰が送ったかは見えません。応援の横には、最近応援したファンの動物だけを、ニックネームなしで表示します。</p>
      <p>応募内容を読むのはサイトの運営者だけで、返事にはメールアドレスを使います。<Link href="/apply">応募ページ</Link>で変更や取り消しができます。サイトの運営者は、誰がチームにいるか、協力スタッフが何を送ったかも、メールアドレスと一緒に見られます。採用した写真や情報は、名前を出さずにサイトに載ることがあります。</p>

      <h2 className="subtitle">ファンカード</h2>
      <p>ファンカードは、自分で共有するまで非公開です。共有している間は、カード、QRコード、リンクを持っている人が、ニックネーム、色と小物で飾った動物、選んだ推しとひとこと、フォロー中のグループ、集めたシールを見られます。本名、メールアドレス、投票、応援、お知らせは見えません。</p>
      <p>QRコードに入っているのは、ランダムなコードが付いたリンクだけです。友だち申請をすると、カードが非公開でも、相手にニックネームと飾った動物が見えます。友だちには、どちらかが友だちから削除するまで表示されます。サイトの運営者とモデレーターはニックネームを見ることができ、ルールに合わないものを非表示にできます。モデレーターに見えるのは、ニックネームと動物だけです。</p>
      <p><Link href="/fan">マイファンカード</Link>で、共有をやめる、新しいコードにする、人をブロックする、カードを削除することができます。すでに渡したカードの画像は相手の手元に残りますが、前のコードは使えなくなります。</p>

      <h2 className="subtitle">Cookie</h2>
      <p>Cookieは、ログインとログイン状態の維持だけに使います。広告も、追跡用のCookieもありません。</p>

      <h2 className="subtitle">訪問数の集計</h2>
      <p>どのページが人気かを知るために、アカウントの有無にかかわらず、Cloudflare Web Analyticsで訪問数を数えます。見たページ、表示の速さ、国、端末とブラウザの種類、どのサイトから来たかを記録します。Cookieは使わず、あなたが誰かを特定しようとすることもありません。Cloudflareは、記録を受け取ったあとIPアドレスを破棄します。私たちに見えるのは合計だけで、アカウントとは結び付けません。</p>

      <h2 className="subtitle">関係する会社</h2>
      <p>情報を販売したり、広告のために共有したりすることはありません。ログインはGoogleが処理します。サイトの運用とデータの保管はCloudflareが行います。ほかのウェブホスティングと同じように、CloudflareはIPアドレスなど訪問に関する技術的な情報を処理します。私たちは問題を直すために、短期間だけ残る技術的な記録を見ることがあります。</p>

      <h2 className="subtitle">データの削除</h2>
      <p><Link href="/account">マイアカウント</Link>を開き、「アカウントを削除」を選んでください。名前、メールアドレス、選んだ内容、投票、応援、ファンカード、友だち、応募内容、チームでの役割、協力スタッフとして送ったものがサイトからすぐに削除されます。すでに採用した写真と情報はサイトに残ります。自動バックアップには、最長30日間コピーが残ることがあります。Googleアカウントの接続済みアプリからChouchouを削除することもできます。</p>

      <h2 className="subtitle">変更</h2>
      <p>保存する内容が変わったときは、このページと日付を更新します。</p>
    </>
  ),
};

export default async function Page({ params }: Props) {
  return <main className="plain-page">{text[(await params).lang as Lang]}</main>;
}
