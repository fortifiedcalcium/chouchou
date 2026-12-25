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
      <p>Your stickers, follows, reminders, poll picks, language and light or dark setting are saved in your own browser. They are not sent to us. Clearing your browser data removes them.</p>

      <h2 className="subtitle">When you sign in with Google</h2>
      <p>We save this so your choices follow you to every device:</p>
      <ul>
        <li>your name, your email address and the ID number Google gives your account</li>
        <li>your stickers, follows, reminders and poll votes</li>
        <li>when you signed in, and until when you stay signed in</li>
      </ul>
      <p>We do not keep your Google photo, and we never see your Google password. We cannot read your Gmail, contacts or anything else in your Google account.</p>
      <p>Other visitors see only the total number of votes, never who voted.</p>

      <h2 className="subtitle">Cookies</h2>
      <p>We use cookies only for signing in and staying signed in. There are no ads and no tracking cookies.</p>

      <h2 className="subtitle">Who else is involved</h2>
      <p>We do not sell your information or share it for advertising. Google handles the sign-in. Cloudflare runs the site and stores its data for us. Like any web host, it handles technical details of each visit, such as your IP address, and we can see short-lived technical logs to fix problems.</p>

      <h2 className="subtitle">Deleting your data</h2>
      <p>Open <Link href="/account">your account</Link> and choose Delete my account. Your name, email, choices and votes are removed from the site right away. Copies in automatic backups can remain for up to 30 days. You can also remove Chouchou from the connected apps in your Google account.</p>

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
      <p>스티커, 팔로우, 알림, 투표 선택, 언어, 라이트 또는 다크 설정은 사용 중인 브라우저에 저장돼요. 저희에게 전송되지 않아요. 브라우저 데이터를 지우면 함께 사라져요.</p>

      <h2 className="subtitle">Google로 로그인할 때</h2>
      <p>어느 기기에서든 선택한 내용을 이어서 볼 수 있도록 다음 정보를 저장해요.</p>
      <ul>
        <li>이름, 이메일 주소, Google이 계정에 부여한 ID 번호</li>
        <li>스티커, 팔로우, 알림, 투표</li>
        <li>로그인한 시각과 로그인이 유지되는 기한</li>
      </ul>
      <p>Google 프로필 사진은 보관하지 않고, Google 비밀번호는 볼 수 없어요. Gmail, 연락처 등 Google 계정의 다른 내용도 읽을 수 없어요.</p>
      <p>다른 방문자에게는 전체 투표수만 보이고, 누가 투표했는지는 보이지 않아요.</p>

      <h2 className="subtitle">쿠키</h2>
      <p>쿠키는 로그인하고 로그인 상태를 유지하는 데만 써요. 광고도, 추적 쿠키도 없어요.</p>

      <h2 className="subtitle">함께하는 회사</h2>
      <p>저희는 정보를 팔거나 광고 목적으로 공유하지 않아요. 로그인은 Google이 처리해요. 사이트 운영과 데이터 보관은 Cloudflare가 맡아요. 다른 웹 호스팅 회사처럼 Cloudflare도 IP 주소 등 방문에 관한 기술 정보를 처리하고, 저희는 문제를 고치기 위해 짧은 기간만 남는 기술 기록을 볼 수 있어요.</p>

      <h2 className="subtitle">데이터 삭제</h2>
      <p><Link href="/account">내 계정</Link>에서 ‘내 계정 삭제’를 누르세요. 이름, 이메일, 선택한 내용, 투표가 사이트에서 바로 삭제돼요. 자동 백업에는 최대 30일 동안 사본이 남을 수 있어요. Google 계정의 연결된 앱 목록에서 Chouchou를 삭제할 수도 있어요.</p>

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
      <p>シール、フォロー、お知らせ、投票の選択、言語、ライトまたはダークの設定は、お使いのブラウザに保存されます。私たちには送信されません。ブラウザのデータを消去すると、一緒に消えます。</p>

      <h2 className="subtitle">Googleでログインした場合</h2>
      <p>どの端末でも続きから使えるように、次の情報を保存します。</p>
      <ul>
        <li>名前、メールアドレス、Googleがアカウントに付けたID番号</li>
        <li>シール、フォロー、お知らせ、投票</li>
        <li>ログインした日時と、ログインが続く期限</li>
      </ul>
      <p>Googleのプロフィール写真は保存しません。Googleのパスワードを見ることもありません。Gmailや連絡先など、Googleアカウントのほかの内容を読むこともできません。</p>
      <p>ほかの人に見えるのは投票の合計数だけで、誰が投票したかは見えません。</p>

      <h2 className="subtitle">Cookie</h2>
      <p>Cookieは、ログインとログイン状態の維持だけに使います。広告も、追跡用のCookieもありません。</p>

      <h2 className="subtitle">関係する会社</h2>
      <p>情報を販売したり、広告のために共有したりすることはありません。ログインはGoogleが処理します。サイトの運用とデータの保管はCloudflareが行います。ほかのウェブホスティングと同じように、CloudflareはIPアドレスなど訪問に関する技術的な情報を処理します。私たちは問題を直すために、短期間だけ残る技術的な記録を見ることがあります。</p>

      <h2 className="subtitle">データの削除</h2>
      <p><Link href="/account">マイアカウント</Link>を開き、「アカウントを削除」を選んでください。名前、メールアドレス、選んだ内容、投票がサイトからすぐに削除されます。自動バックアップには、最長30日間コピーが残ることがあります。Googleアカウントの接続済みアプリからChouchouを削除することもできます。</p>

      <h2 className="subtitle">変更</h2>
      <p>保存する内容が変わったときは、このページと日付を更新します。</p>
    </>
  ),
};

export default async function Page({ params }: Props) {
  return <main className="plain-page">{text[(await params).lang as Lang]}</main>;
}
