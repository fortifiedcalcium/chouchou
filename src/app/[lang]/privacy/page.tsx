import { Link } from "@/components/lang";
import { pageMetadata } from "@/components/shell";
import type { Lang } from "@/lib/i18n/lang";
import { words } from "@/lib/i18n/words";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props) {
  const lang = (await params).lang as Lang;
  return pageMetadata(lang, "/privacy", words[lang].privacy);
}

// Keep this true, in every language. If the site starts to store or send something new, say so here first.
const text: Record<Lang, React.ReactNode> = {
  en: (
    <>
      <h1 className="title">Privacy</h1>
      <p className="muted">Last updated December 27, 2026</p>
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
        <li>if you ask to look after a group: the group, when, and whether your nickname may show on its page</li>
        <li>if you join the team: your role, since when, the nicknames you hide as a moderator, the photos, texts and links you send or keep in drafts as a contributor, which of your stories and albums went on the site, which pages you helped with and whether your nickname may show there, and your messages in the team chat, which the team sees with your nickname</li>
        <li>when you signed in, and until when you stay signed in</li>
      </ul>
      <p>We do not keep your Google photo, and we never see your Google password. We cannot read your Gmail, contacts or anything else in your Google account.</p>
      <p>Other visitors see only the total number of votes and cheers, never who sent them. Beside the cheers we show the animals of the latest fans, without nicknames.</p>
      <p>Only the site owner reads applications to help, and uses your email address to answer. You can change yours or take it back on <Link href="/apply">the application page</Link>. The site owner also sees who is on the team and what contributors send, with their email address. An accepted photo or fact can show on the site, without your name. If you look after a group and agree to show your nickname, everyone who opens that group’s page sees your nickname and your animal.</p>

      <h2 className="subtitle">Your fan card</h2>
      <p>A fan card is private until you choose to share it. While you share it, anyone who has your card, QR code or link can see your nickname, your animal with its color and outfit, the favorite and the line you picked, the groups you follow and the stickers you collected. They never see your real name, email, votes, cheers or reminders. Contributors also have a bronze, silver or gold badge there, for how much of their work is on the site.</p>
      <p>The QR code holds only a link with a random code. If you ask someone to be friends, they see your nickname and your animal with its outfit, even if your card is private. Friends keep seeing those until one of you removes the other. The site owner and our moderators can see nicknames and hide ones that break the rules. Moderators see only the nickname and the animal.</p>
      <p>On <Link href="/fan">your fan card</Link> you can stop sharing, get a new code, block someone or delete the card. Pictures of your card that you already gave to others stay with them, but the old code stops working. Someone who blocks you sees only the nickname and animal you had then, never your new ones.</p>

      <h2 className="subtitle">When you write to us</h2>
      <p>If you use the <Link href="/contact">Contact page</Link>, we keep what it is about, your message, when you sent it, the code of the fan card if you report one, and your email address if you gave it. Only the site owner reads this, and uses the address only to answer. It is not connected to your account. We delete a message when we no longer need it or when you ask us to.</p>

      <h2 className="subtitle">Cookies</h2>
      <p>We use cookies only for signing in and staying signed in. There are no ads and no tracking cookies.</p>

      <h2 className="subtitle">Counting visits</h2>
      <p>Cloudflare Web Analytics counts visits, with or without an account, so we know which pages people like. It notes the page, how fast it loaded, the country, the kind of device and browser, and the site that led you here. It uses no cookies and does not try to recognize you. Cloudflare discards your IP address after receiving the count. We see only totals, and we do not connect them to your account.</p>

      <h2 className="subtitle">Who else is involved</h2>
      <p>We do not sell your information or share it for advertising. Google handles the sign-in, and Gmail delivers our welcome email if you join the team. Cloudflare runs the site and stores its data for us. Like any web host, it handles technical details of each visit, such as your IP address, and we can see short-lived technical logs to fix problems.</p>

      <h2 className="subtitle">Deleting your data</h2>
      <p>Open <Link href="/account">your account</Link> and choose Delete my account. Your name, email, choices, votes, cheers, fan card, friends, application, team role, what you sent or drafted as a contributor, and your team chat messages are removed from the site right away. Photos and facts we already accepted stay on the site. Copies in automatic backups can remain for up to 30 days. You can also remove Chouchou from the connected apps in your Google account.</p>

      <h2 className="subtitle">Changes</h2>
      <p>If what we keep changes, we will update this page and its date.</p>
    </>
  ),
  ko: (
    <>
      <h1 className="title">개인정보</h1>
      <p className="muted">최종 수정일 2026년 12월 27일</p>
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
        <li>그룹을 맡고 싶다고 신청했다면 그 그룹, 날짜, 그룹 페이지에 닉네임을 보여도 되는지</li>
        <li>팀원이 되었다면 역할, 시작한 때, 운영진으로서 가린 닉네임, 기여자로서 보내거나 임시 저장한 사진, 글, 링크, 사이트에 올라간 내 이야기와 앨범 기록, 도운 페이지와 그곳에 닉네임을 보여도 되는지, 팀 채팅에 쓴 메시지(팀원에게 닉네임과 함께 보여요)</li>
        <li>로그인한 시각과 로그인이 유지되는 기한</li>
      </ul>
      <p>Google 프로필 사진은 보관하지 않고, Google 비밀번호는 볼 수 없어요. Gmail, 연락처 등 Google 계정의 다른 내용도 읽을 수 없어요.</p>
      <p>다른 방문자에게는 전체 투표수와 응원 수만 보이고, 누가 보냈는지는 보이지 않아요. 응원 옆에는 최근에 응원한 팬들의 동물만 닉네임 없이 보여요.</p>
      <p>지원서는 사이트 운영자만 읽고, 답장을 보낼 때 이메일 주소를 써요. <Link href="/apply">지원 페이지</Link>에서 고치거나 취소할 수 있어요. 사이트 운영자는 누가 팀원인지, 기여자가 무엇을 보냈는지도 이메일 주소와 함께 볼 수 있어요. 채택된 사진이나 정보는 이름 없이 사이트에 보일 수 있어요. 그룹을 맡고 닉네임 표시에 동의하면, 그 그룹 페이지를 여는 모든 사람이 닉네임과 동물을 볼 수 있어요.</p>

      <h2 className="subtitle">팬 카드</h2>
      <p>팬 카드는 직접 공유하기 전까지 비공개예요. 공유하는 동안에는 카드, QR 코드, 링크를 가진 사람이 닉네임, 색과 소품으로 꾸민 동물, 골라 둔 최애와 한마디, 팔로우한 그룹, 모은 스티커를 볼 수 있어요. 실명, 이메일, 투표, 응원, 알림은 절대 보이지 않아요. 기여자는 사이트에 올라간 작업에 따라 브론즈, 실버, 골드 배지도 보여요.</p>
      <p>QR 코드에는 무작위 코드가 들어간 링크만 있어요. 친구 신청을 하면 카드가 비공개여도 상대에게 닉네임과 꾸민 동물이 보여요. 친구에게는 둘 중 한 명이 친구를 삭제할 때까지 계속 보여요. 사이트 운영자와 운영진은 닉네임을 볼 수 있고, 규칙에 맞지 않으면 가릴 수 있어요. 운영진에게는 닉네임과 동물만 보여요.</p>
      <p><Link href="/fan">내 팬 카드</Link>에서 공유를 멈추거나, 새 코드를 받거나, 다른 사람을 차단하거나, 카드를 삭제할 수 있어요. 이미 다른 사람에게 준 카드 이미지는 그 사람에게 남지만, 이전 코드는 작동하지 않아요. 나를 차단한 사람에게는 그때의 닉네임과 동물만 보이고, 새로 바꾼 것은 보이지 않아요.</p>

      <h2 className="subtitle">저희에게 연락할 때</h2>
      <p><Link href="/contact">문의 페이지</Link>를 쓰면 주제, 메시지, 보낸 때, 신고한 팬 카드의 코드, 직접 남긴 이메일 주소를 보관해요. 사이트 운영자만 읽고, 주소는 답장할 때만 써요. 계정과 연결하지 않아요. 더 필요하지 않거나 삭제를 요청하시면 메시지를 지워요.</p>

      <h2 className="subtitle">쿠키</h2>
      <p>쿠키는 로그인하고 로그인 상태를 유지하는 데만 써요. 광고도, 추적 쿠키도 없어요.</p>

      <h2 className="subtitle">방문 수 세기</h2>
      <p>어떤 페이지가 인기 있는지 알기 위해, 계정이 있든 없든 Cloudflare Web Analytics로 방문 수를 세요. 방문한 페이지, 열리는 속도, 국가, 기기와 브라우저 종류, 어느 사이트에서 왔는지를 기록해요. 쿠키를 쓰지 않고, 누구인지 알아내려고 하지 않아요. Cloudflare는 기록을 받은 뒤 IP 주소를 버려요. 저희는 합계만 볼 수 있고, 계정과 연결하지 않아요.</p>

      <h2 className="subtitle">함께하는 회사</h2>
      <p>저희는 정보를 팔거나 광고 목적으로 공유하지 않아요. 로그인은 Google이 처리하고, 팀에 합류하면 보내 드리는 환영 이메일은 Gmail로 보내요. 사이트 운영과 데이터 보관은 Cloudflare가 맡아요. 다른 웹 호스팅 회사처럼 Cloudflare도 IP 주소 등 방문에 관한 기술 정보를 처리하고, 저희는 문제를 고치기 위해 짧은 기간만 남는 기술 기록을 볼 수 있어요.</p>

      <h2 className="subtitle">데이터 삭제</h2>
      <p><Link href="/account">내 계정</Link>에서 ‘내 계정 삭제’를 누르세요. 이름, 이메일, 선택한 내용, 투표, 응원, 팬 카드, 친구, 지원서, 팀 역할, 기여자로서 보내거나 임시 저장한 자료, 팀 채팅 메시지가 사이트에서 바로 삭제돼요. 이미 채택된 사진과 정보는 사이트에 남아요. 자동 백업에는 최대 30일 동안 사본이 남을 수 있어요. Google 계정의 연결된 앱 목록에서 Chouchou를 삭제할 수도 있어요.</p>

      <h2 className="subtitle">변경</h2>
      <p>보관하는 정보가 바뀌면 이 페이지와 날짜를 고칠게요.</p>
    </>
  ),
  ja: (
    <>
      <h1 className="title">プライバシー</h1>
      <p className="muted">最終更新日 2026年12月27日</p>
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
        <li>グループの担当に応募した場合は、そのグループ、日時、グループのページにニックネームを表示してよいか</li>
        <li>チームに入った場合は、役割、始めた日時、モデレーターとして非表示にしたニックネーム、協力スタッフとして送った、または下書きに保存した写真、文章、リンク、サイトに載った自分のストーリーとアルバムの記録、協力したページと、そこにニックネームを表示してよいか、チームチャットのメッセージ(チームにニックネームと一緒に表示されます)</li>
        <li>ログインした日時と、ログインが続く期限</li>
      </ul>
      <p>Googleのプロフィール写真は保存しません。Googleのパスワードを見ることもありません。Gmailや連絡先など、Googleアカウントのほかの内容を読むこともできません。</p>
      <p>ほかの人に見えるのは投票と応援の合計数だけで、誰が送ったかは見えません。応援の横には、最近応援したファンの動物だけを、ニックネームなしで表示します。</p>
      <p>応募内容を読むのはサイトの運営者だけで、返事にはメールアドレスを使います。<Link href="/apply">応募ページ</Link>で変更や取り消しができます。サイトの運営者は、誰がチームにいるか、協力スタッフが何を送ったかも、メールアドレスと一緒に見られます。採用した写真や情報は、名前を出さずにサイトに載ることがあります。グループを担当し、ニックネームの表示に同意すると、そのグループのページを開いた人全員にニックネームと動物が表示されます。</p>

      <h2 className="subtitle">ファンカード</h2>
      <p>ファンカードは、自分で共有するまで非公開です。共有している間は、カード、QRコード、リンクを持っている人が、ニックネーム、色と小物で飾った動物、選んだ推しとひとこと、フォロー中のグループ、集めたシールを見られます。本名、メールアドレス、投票、応援、お知らせは見えません。協力スタッフには、サイトに載った協力の数に応じて、ブロンズ、シルバー、ゴールドのバッジも表示されます。</p>
      <p>QRコードに入っているのは、ランダムなコードが付いたリンクだけです。友だち申請をすると、カードが非公開でも、相手にニックネームと飾った動物が見えます。友だちには、どちらかが友だちから削除するまで表示されます。サイトの運営者とモデレーターはニックネームを見ることができ、ルールに合わないものを非表示にできます。モデレーターに見えるのは、ニックネームと動物だけです。</p>
      <p><Link href="/fan">マイファンカード</Link>で、共有をやめる、新しいコードにする、人をブロックする、カードを削除することができます。すでに渡したカードの画像は相手の手元に残りますが、前のコードは使えなくなります。あなたをブロックした人に見えるのは、そのときのニックネームと動物だけです。新しいものは見えません。</p>

      <h2 className="subtitle">お問い合わせの場合</h2>
      <p><Link href="/contact">お問い合わせページ</Link>を使うと、内容の種類、メッセージ、送った日時、報告したファンカードのコード、記入した場合はメールアドレスを保存します。読むのはサイトの運営者だけで、メールアドレスは返信にだけ使います。アカウントとは結び付けません。必要がなくなったとき、または削除を希望されたときに、メッセージを削除します。</p>

      <h2 className="subtitle">Cookie</h2>
      <p>Cookieは、ログインとログイン状態の維持だけに使います。広告も、追跡用のCookieもありません。</p>

      <h2 className="subtitle">訪問数の集計</h2>
      <p>どのページが人気かを知るために、アカウントの有無にかかわらず、Cloudflare Web Analyticsで訪問数を数えます。見たページ、表示の速さ、国、端末とブラウザの種類、どのサイトから来たかを記録します。Cookieは使わず、あなたが誰かを特定しようとすることもありません。Cloudflareは、記録を受け取ったあとIPアドレスを破棄します。私たちに見えるのは合計だけで、アカウントとは結び付けません。</p>

      <h2 className="subtitle">関係する会社</h2>
      <p>情報を販売したり、広告のために共有したりすることはありません。ログインはGoogleが処理し、チームに加わった方への歓迎メールはGmailで送ります。サイトの運用とデータの保管はCloudflareが行います。ほかのウェブホスティングと同じように、CloudflareはIPアドレスなど訪問に関する技術的な情報を処理します。私たちは問題を直すために、短期間だけ残る技術的な記録を見ることがあります。</p>

      <h2 className="subtitle">データの削除</h2>
      <p><Link href="/account">マイアカウント</Link>を開き、「アカウントを削除」を選んでください。名前、メールアドレス、選んだ内容、投票、応援、ファンカード、友だち、応募内容、チームでの役割、協力スタッフとして送ったものや下書き、チームチャットのメッセージがサイトからすぐに削除されます。すでに採用した写真と情報はサイトに残ります。自動バックアップには、最長30日間コピーが残ることがあります。Googleアカウントの接続済みアプリからChouchouを削除することもできます。</p>

      <h2 className="subtitle">変更</h2>
      <p>保存する内容が変わったときは、このページと日付を更新します。</p>
    </>
  ),
  fil: (
    <>
      <h1 className="title">Privacy</h1>
      <p className="muted">Huling na-update noong Disyembre 27, 2026</p>
      <p>Ang Chouchou ay site na gawa ng fan para sumubaybay sa mga girl group at boy group. Magagamit mo ito nang walang account. Sinasabi ng page na ito kung ano ang itinatago nito at bakit.</p>

      <h2 className="subtitle">Nang walang account</h2>
      <p>Naka-save sa sarili mong browser ang mga sticker, follow, paalala, pinili sa botohan, wika, maliwanag o madilim na kulay at ang mga abisong isinara mo. Hindi ito ipinapadala sa amin. Mawawala ang mga ito kapag binura mo ang data ng browser mo.</p>
      <p>Ginagawa sa browser mo ang calendar file para sa mga kaarawan. Kapag nag-tap ka ng link ng Google Calendar, magbubukas ang Google na nakalagay na ang kaarawang iyon.</p>

      <h2 className="subtitle">Kapag nag-sign in ka gamit ang Google</h2>
      <p>Sine-save namin ang mga ito para sumunod ang mga pinili mo sa bawat device:</p>
      <ul>
        <li>ang pangalan mo, email address mo at ang numero ng ID na ibinibigay ng Google sa account mo</li>
        <li>ang iyong mga sticker, follow, paalala, boto at cheer</li>
        <li>kung gagawa ka ng fan card: ang palayaw mo, ang hayop mo, kulay at suot nito, ang paborito at linyang pinili mo, ang mga kaibigan mo, mga friend request at sinumang i-block mo</li>
        <li>kung mag-a-apply ka para tumulong: ang papel, kung saan ka makakatulong, ang mga wika mo, ang mensahe mo, kung kailan mo ito ipinadala at kung gusto naming sumali ka</li>
        <li>kung hiniling mong mag-alaga ng grupo: ang grupo, kung kailan, at kung puwedeng ipakita ang palayaw mo sa page nito</li>
        <li>kung sasali ka sa team: ang papel mo, kung mula kailan, ang mga palayaw na itinatago mo bilang moderator, ang mga larawan, teksto at link na ipinapadala mo o nasa draft mo bilang contributor, kung alin sa mga kuwento at album mo ang nasa site, kung aling mga page ang tinulungan mo at kung puwedeng ipakita roon ang palayaw mo, at ang mga mensahe mo sa chat ng team, na nakikita ng team kasama ang palayaw mo</li>
        <li>kung kailan ka nag-sign in, at hanggang kailan ka naka-sign in</li>
      </ul>
      <p>Hindi namin itinatago ang larawan mo sa Google, at hindi namin nakikita ang password mo sa Google. Hindi namin mababasa ang Gmail, contacts o anumang iba pa sa Google account mo.</p>
      <p>Kabuuang bilang lang ng boto at cheer ang nakikita ng ibang bisita, hindi kung sino ang nagpadala. Sa tabi ng mga cheer, ipinapakita namin ang mga hayop ng mga huling fan, nang walang palayaw.</p>
      <p>Ang may-ari lang ng site ang nagbabasa ng mga application para tumulong, at ginagamit niya ang email address mo para sumagot. Puwede mong baguhin o bawiin ang sa iyo sa <Link href="/apply">page ng application</Link>. Nakikita rin ng may-ari ng site kung sino ang nasa team at kung ano ang ipinapadala ng mga contributor, kasama ang email address nila. Puwedeng lumabas sa site ang tinanggap na larawan o impormasyon, nang wala ang pangalan mo. Kung nag-aalaga ka ng grupo at pumayag kang ipakita ang palayaw mo, makikita ng lahat ng nagbubukas ng page ng grupo ang palayaw at hayop mo.</p>

      <h2 className="subtitle">Ang fan card mo</h2>
      <p>Pribado ang fan card hanggang piliin mong ibahagi ito. Habang ibinabahagi mo ito, makikita ng sinumang may card, QR code o link mo ang palayaw mo, ang hayop mo kasama ang kulay at suot nito, ang paborito at linyang pinili mo, ang mga grupong naka-follow ka at ang mga sticker na nakolekta mo. Hindi nila makikita ang tunay mong pangalan, email, boto, cheer o paalala. May bronze, silver o gold na badge din doon ang mga contributor, ayon sa dami ng gawa nila sa site.</p>
      <p>Link lang na may random na code ang laman ng QR code. Kung hihilingin mong maging kaibigan ang isang tao, makikita niya ang palayaw mo at ang hayop mo na may suot nito, kahit pribado ang card mo. Patuloy itong makikita ng mga kaibigan hanggang alisin ng isa sa inyo ang isa. Nakikita ng may-ari ng site at ng mga moderator namin ang mga palayaw at puwede nilang itago ang mga lumalabag sa patakaran. Palayaw at hayop lang ang nakikita ng mga moderator.</p>
      <p>Sa <Link href="/fan">fan card mo</Link>, puwede kang tumigil sa pagbabahagi, kumuha ng bagong code, mag-block o burahin ang card. Mananatili sa iba ang mga larawan ng card na naibigay mo na, pero hindi na gagana ang lumang code. Ang nag-block sa iyo ay nakakakita lang ng palayaw at hayop mo noong panahong iyon, hindi ng mga bago.</p>

      <h2 className="subtitle">Kapag sumulat ka sa amin</h2>
      <p>Kung gagamitin mo ang <Link href="/contact">contact page</Link>, itinatago namin kung tungkol saan ito, ang mensahe mo, kung kailan mo ito ipinadala, ang code ng fan card kung may ini-report ka, at ang email address mo kung ibinigay mo. Ang may-ari lang ng site ang nakakabasa nito, at ginagamit lang ang address para sumagot. Hindi ito nakakonekta sa account mo. Binubura namin ang mensahe kapag hindi na ito kailangan o kapag hiniling mo.</p>

      <h2 className="subtitle">Cookies</h2>
      <p>Gumagamit lang kami ng cookies para sa pag-sign in at pananatiling naka-sign in. Walang ad at walang tracking cookies.</p>

      <h2 className="subtitle">Pagbilang ng mga bisita</h2>
      <p>Binibilang ng Cloudflare Web Analytics ang mga pagbisita, may account man o wala, para malaman namin kung aling mga page ang gusto ng mga tao. Itinatala nito ang page, kung gaano ito kabilis nag-load, ang bansa, ang uri ng device at browser, at ang site na nagdala sa iyo rito. Hindi ito gumagamit ng cookies at hindi ka nito sinusubukang kilalanin. Itinatapon ng Cloudflare ang IP address mo pagkatapos matanggap ang bilang. Kabuuan lang ang nakikita namin, at hindi namin ito iniuugnay sa account mo.</p>

      <h2 className="subtitle">Sino pa ang kasangkot</h2>
      <p>Hindi namin ibinebenta ang impormasyon mo o ibinabahagi para sa advertising. Google ang humahawak sa pag-sign in, at Gmail ang naghahatid ng welcome email namin kung sasali ka sa team. Cloudflare ang nagpapatakbo ng site at nag-iimbak ng data nito para sa amin. Gaya ng anumang web host, humahawak ito ng mga teknikal na detalye ng bawat pagbisita, gaya ng IP address mo, at nakakakita kami ng mga teknikal na log na panandalian lang para ayusin ang mga problema.</p>

      <h2 className="subtitle">Pagbura ng data mo</h2>
      <p>Buksan ang <Link href="/account">account mo</Link> at piliin ang Burahin ang account ko. Agad na aalisin sa site ang pangalan mo, email, mga pinili, boto, cheer, fan card, kaibigan, application, papel sa team, ang mga ipinadala o nasa draft mo bilang contributor at ang mga mensahe mo sa chat ng team. Mananatili sa site ang mga larawan at impormasyong tinanggap na namin. Puwedeng manatili ang mga kopya sa automatic backup nang hanggang 30 araw. Puwede mo ring alisin ang Chouchou sa mga konektadong app sa Google account mo.</p>

      <h2 className="subtitle">Mga pagbabago</h2>
      <p>Kung magbago ang itinatago namin, ia-update namin ang page na ito at ang petsa nito.</p>
    </>
  ),
  id: (
    <>
      <h1 className="title">Privasi</h1>
      <p className="muted">Terakhir diperbarui 27 Desember 2026</p>
      <p>Chouchou adalah situs buatan penggemar untuk mengikuti girl group dan boy group. Kamu bisa memakainya tanpa akun. Halaman ini menjelaskan apa yang disimpan dan alasannya.</p>

      <h2 className="subtitle">Tanpa akun</h2>
      <p>Stiker, grup yang diikuti, pengingat, pilihan voting, bahasa, mode terang atau gelap dan pemberitahuan yang kamu tutup disimpan di browsermu sendiri. Semua itu tidak dikirim ke kami. Menghapus data browser akan menghilangkannya.</p>
      <p>File kalender untuk ulang tahun dibuat di browsermu. Kalau kamu mengetuk tautan Google Calendar, Google terbuka dengan ulang tahun itu sudah terisi.</p>

      <h2 className="subtitle">Saat kamu masuk dengan Google</h2>
      <p>Kami menyimpan ini supaya pilihanmu ikut di setiap perangkat:</p>
      <ul>
        <li>namamu, alamat emailmu dan nomor ID yang diberikan Google untuk akunmu</li>
        <li>stiker, grup yang diikuti, pengingat, vote dan dukunganmu</li>
        <li>kalau kamu membuat kartu fan: nama panggilan, hewan, warna dan pakaiannya, favorit dan kalimat yang kamu pilih, teman, permintaan pertemanan dan siapa pun yang kamu blokir</li>
        <li>kalau kamu melamar untuk membantu: perannya, apa yang bisa kamu bantu, bahasamu, pesanmu, kapan kamu mengirimnya dan apakah kami ingin kamu bergabung</li>
        <li>kalau kamu meminta untuk merawat grup: grupnya, kapan, dan apakah nama panggilanmu boleh tampil di halamannya</li>
        <li>kalau kamu bergabung dengan tim: peranmu, sejak kapan, nama panggilan yang kamu sembunyikan sebagai moderator, foto, teks serta tautan yang kamu kirim atau simpan sebagai draf sebagai kontributor, cerita dan albummu yang tampil di situs, halaman yang kamu bantu dan apakah nama panggilanmu boleh tampil di sana, dan pesanmu di chat tim, yang dilihat tim bersama nama panggilanmu</li>
        <li>kapan kamu masuk, dan sampai kapan kamu tetap masuk</li>
      </ul>
      <p>Kami tidak menyimpan foto Google-mu, dan tidak pernah melihat kata sandi Google-mu. Kami tidak bisa membaca Gmail, kontak atau apa pun di akun Google-mu.</p>
      <p>Pengunjung lain hanya melihat jumlah total vote dan dukungan, tidak pernah siapa pengirimnya. Di samping dukungan, kami menampilkan hewan dari fan terbaru, tanpa nama panggilan.</p>
      <p>Hanya pemilik situs yang membaca lamaran untuk membantu, dan memakai alamat emailmu untuk menjawab. Kamu bisa mengubah atau menariknya di <Link href="/apply">halaman lamaran</Link>. Pemilik situs juga melihat siapa yang ada di tim dan apa yang dikirim kontributor, beserta alamat emailnya. Foto atau fakta yang diterima bisa tampil di situs, tanpa namamu. Kalau kamu merawat grup dan setuju menampilkan nama panggilanmu, semua orang yang membuka halaman grup itu melihat nama panggilan dan hewanmu.</p>

      <h2 className="subtitle">Kartu fan kamu</h2>
      <p>Kartu fan bersifat pribadi sampai kamu memilih membagikannya. Selama dibagikan, siapa pun yang punya kartu, kode QR atau tautanmu bisa melihat nama panggilanmu, hewanmu dengan warna dan pakaiannya, favorit dan kalimat yang kamu pilih, grup yang kamu ikuti dan stiker yang kamu koleksi. Mereka tidak pernah melihat nama asli, email, vote, dukungan atau pengingatmu. Kontributor juga punya lencana perunggu, perak, atau emas di sana, sesuai banyaknya karya mereka di situs.</p>
      <p>Kode QR hanya berisi tautan dengan kode acak. Kalau kamu meminta seseorang berteman, ia melihat nama panggilanmu dan hewanmu dengan pakaiannya, meski kartumu bersifat pribadi. Teman tetap melihatnya sampai salah satu dari kalian menghapus yang lain. Pemilik situs dan moderator kami bisa melihat nama panggilan dan menyembunyikan yang melanggar aturan. Moderator hanya melihat nama panggilan dan hewannya.</p>
      <p>Di <Link href="/fan">kartu fan kamu</Link> kamu bisa berhenti berbagi, membuat kode baru, memblokir seseorang atau menghapus kartu. Gambar kartu yang sudah kamu berikan tetap ada pada orang lain, tetapi kode lamanya tidak berfungsi lagi. Orang yang memblokirmu hanya melihat nama panggilan dan hewanmu saat itu, bukan yang baru.</p>

      <h2 className="subtitle">Saat kamu menulis kepada kami</h2>
      <p>Kalau kamu memakai <Link href="/contact">halaman kontak</Link>, kami menyimpan topiknya, pesanmu, kapan kamu mengirimnya, kode kartu fan kalau kamu melaporkannya, dan alamat emailmu kalau kamu mengisinya. Hanya pemilik situs yang membacanya, dan alamat itu hanya dipakai untuk membalas. Pesan ini tidak dihubungkan dengan akunmu. Kami menghapus pesan kalau sudah tidak diperlukan atau kalau kamu memintanya.</p>

      <h2 className="subtitle">Cookie</h2>
      <p>Kami memakai cookie hanya untuk masuk dan tetap masuk. Tidak ada iklan dan tidak ada cookie pelacak.</p>

      <h2 className="subtitle">Menghitung kunjungan</h2>
      <p>Cloudflare Web Analytics menghitung kunjungan, dengan atau tanpa akun, supaya kami tahu halaman mana yang disukai. Yang dicatat adalah halamannya, seberapa cepat dimuat, negara, jenis perangkat dan browser, dan situs yang membawamu ke sini. Layanan ini tidak memakai cookie dan tidak mencoba mengenalimu. Cloudflare membuang alamat IP-mu setelah menerima hitungan itu. Kami hanya melihat jumlah total, dan tidak menghubungkannya dengan akunmu.</p>

      <h2 className="subtitle">Siapa lagi yang terlibat</h2>
      <p>Kami tidak menjual informasimu atau membagikannya untuk iklan. Google menangani proses masuk, dan Gmail mengirimkan email sambutan kami kalau kamu bergabung dengan tim. Cloudflare menjalankan situs dan menyimpan datanya untuk kami. Seperti layanan hosting lain, Cloudflare menangani detail teknis setiap kunjungan, seperti alamat IP-mu, dan kami bisa melihat catatan teknis berumur pendek untuk memperbaiki masalah.</p>

      <h2 className="subtitle">Menghapus datamu</h2>
      <p>Buka <Link href="/account">akunmu</Link> dan pilih Hapus akun saya. Nama, email, pilihan, vote, dukungan, kartu fan, teman, lamaran, peran di tim, apa yang kamu kirim atau simpan sebagai draf sebagai kontributor, dan pesanmu di chat tim langsung dihapus dari situs. Foto dan fakta yang sudah kami terima tetap ada di situs. Salinan di cadangan otomatis bisa bertahan sampai 30 hari. Kamu juga bisa menghapus Chouchou dari aplikasi yang terhubung di akun Google-mu.</p>

      <h2 className="subtitle">Perubahan</h2>
      <p>Kalau yang kami simpan berubah, kami akan memperbarui halaman ini dan tanggalnya.</p>
    </>
  ),
  es: (
    <>
      <h1 className="title">Privacidad</h1>
      <p className="muted">Última actualización: 27 de diciembre de 2026</p>
      <p>Chouchou es un sitio hecho por fans para seguir a grupos de chicas y de chicos. Puedes usarlo sin una cuenta. Esta página dice qué guarda y por qué.</p>

      <h2 className="subtitle">Sin una cuenta</h2>
      <p>Tus stickers, grupos seguidos, recordatorios, elecciones en las votaciones, idioma, modo claro u oscuro y los avisos que cerraste se guardan en tu propio navegador. No se nos envían. Si borras los datos del navegador, desaparecen.</p>
      <p>El archivo de calendario con los cumpleaños se crea en tu navegador. Si tocas un enlace de Google Calendar, Google se abre con ese cumpleaños ya puesto.</p>

      <h2 className="subtitle">Cuando inicias sesión con Google</h2>
      <p>Guardamos esto para que tus elecciones te sigan a todos tus dispositivos:</p>
      <ul>
        <li>tu nombre, tu correo y el número de identificación que Google da a tu cuenta</li>
        <li>tus stickers, grupos seguidos, recordatorios, votos y ánimos</li>
        <li>si haces una tarjeta de fan: tu apodo, tu animal, su color y lo que lleva puesto, la estrella favorita y la frase que elegiste, tus amistades, las solicitudes de amistad y a quien bloquees</li>
        <li>si envías una solicitud para ayudar: el papel, con qué puedes ayudar, tus idiomas, tu mensaje, cuándo lo enviaste y si nos gustaría que te unieras</li>
        <li>si pides cuidar de un grupo: el grupo, cuándo y si tu apodo puede verse en su página</li>
        <li>si te unes al equipo: tu papel, desde cuándo, los apodos que ocultas al moderar, las fotos, textos y enlaces que envías o guardas en borradores al colaborar, cuáles de tus historias y álbumes salieron en el sitio, en qué páginas ayudaste, si tu apodo puede verse en ellas y tus mensajes en el chat del equipo, que el equipo ve con tu apodo</li>
        <li>cuándo iniciaste sesión y hasta cuándo seguirá abierta</li>
      </ul>
      <p>No guardamos tu foto de Google y nunca vemos tu contraseña de Google. No podemos leer tu Gmail, tus contactos ni nada más de tu cuenta de Google.</p>
      <p>Los demás visitantes solo ven el número total de votos y ánimos, nunca quién los envió. Junto a los ánimos mostramos los animales de los últimos fans, sin apodos.</p>
      <p>Solo la administración del sitio lee las solicitudes para ayudar y usa tu correo para responder. Puedes cambiar o retirar la tuya en <Link href="/apply">la página de solicitud</Link>. La administración también ve quién está en el equipo y lo que envían los colaboradores, con su correo. Una foto o un dato aceptado puede mostrarse en el sitio, sin tu nombre. Si cuidas de un grupo y aceptas mostrar tu apodo, todas las personas que abran la página de ese grupo verán tu apodo y tu animal.</p>

      <h2 className="subtitle">Tu tarjeta de fan</h2>
      <p>La tarjeta de fan es privada hasta que decides compartirla. Mientras la compartes, quien tenga tu tarjeta, código QR o enlace puede ver tu apodo, tu animal con su color y lo que lleva puesto, la estrella favorita y la frase que elegiste, los grupos que sigues y los stickers que coleccionaste. Nunca ve tu nombre real, correo, votos, ánimos ni recordatorios. Quienes colaboran también llevan ahí una insignia de bronce, plata u oro, según cuánto trabajo suyo hay en el sitio.</p>
      <p>El código QR solo contiene un enlace con un código al azar. Si pides amistad a alguien, verá tu apodo y tu animal con lo que lleva puesto, aunque tu tarjeta sea privada. Tus amistades siguen viéndolo hasta que una de las dos personas quite a la otra. La administración del sitio y nuestros moderadores pueden ver los apodos y ocultar los que no cumplan las reglas. Los moderadores solo ven el apodo y el animal.</p>
      <p>En <Link href="/fan">tu tarjeta de fan</Link> puedes dejar de compartir, crear otro código, bloquear a alguien o eliminar la tarjeta. Las imágenes de tu tarjeta que ya diste se quedan con esas personas, pero el código anterior deja de funcionar. Quien te bloquea solo ve el apodo y el animal que tenías entonces, nunca los nuevos.</p>

      <h2 className="subtitle">Cuando nos escribes</h2>
      <p>Si usas la <Link href="/contact">página de contacto</Link>, guardamos el tema, tu mensaje, cuándo lo enviaste, el código de la tarjeta de fan si denuncias una y tu correo si lo diste. Solo la administración del sitio lo lee, y usa el correo solo para responder. No se relaciona con tu cuenta. Eliminamos el mensaje cuando ya no lo necesitamos o cuando lo pides.</p>

      <h2 className="subtitle">Cookies</h2>
      <p>Usamos cookies solo para iniciar sesión y mantenerla abierta. No hay anuncios ni cookies de seguimiento.</p>

      <h2 className="subtitle">Contar las visitas</h2>
      <p>Cloudflare Web Analytics cuenta las visitas, con o sin cuenta, para que sepamos qué páginas gustan. Anota la página, lo rápido que cargó, el país, el tipo de dispositivo y navegador, y el sitio que te trajo aquí. No usa cookies y no intenta reconocerte. Cloudflare descarta tu dirección IP después de recibir el dato. Solo vemos totales y no los relacionamos con tu cuenta.</p>

      <h2 className="subtitle">Quién más participa</h2>
      <p>No vendemos tu información ni la compartimos para publicidad. Google se encarga del inicio de sesión, y Gmail entrega nuestro correo de bienvenida si te unes al equipo. Cloudflare hace funcionar el sitio y guarda sus datos por nosotros. Como cualquier servicio de alojamiento, maneja detalles técnicos de cada visita, como tu dirección IP, y nosotros podemos ver registros técnicos de corta duración para arreglar problemas.</p>

      <h2 className="subtitle">Eliminar tus datos</h2>
      <p>Abre <Link href="/account">tu cuenta</Link> y elige Eliminar mi cuenta. Tu nombre, correo, elecciones, votos, ánimos, tarjeta de fan, amistades, solicitud, papel en el equipo, lo que enviaste o guardaste al colaborar y tus mensajes en el chat del equipo se quitan del sitio de inmediato. Las fotos y los datos que ya aceptamos se quedan en el sitio. Puede haber copias en las copias de seguridad automáticas hasta 30 días. También puedes quitar Chouchou de las aplicaciones conectadas en tu cuenta de Google.</p>

      <h2 className="subtitle">Cambios</h2>
      <p>Si cambia lo que guardamos, actualizaremos esta página y su fecha.</p>
    </>
  ),
  fr: (
    <>
      <h1 className="title">Confidentialité</h1>
      <p className="muted">Dernière mise à jour le 27 décembre 2026</p>
      <p>Chouchou est un site fait par des fans pour suivre des girl groups et des boys bands. Tu peux l’utiliser sans compte. Cette page dit ce qu’il garde et pourquoi.</p>

      <h2 className="subtitle">Sans compte</h2>
      <p>Tes stickers, groupes suivis, rappels, choix dans les votes, langue, mode clair ou sombre et les messages que tu as fermés sont enregistrés dans ton propre navigateur. Ils ne nous sont pas envoyés. Effacer les données du navigateur les supprime.</p>
      <p>Le fichier de calendrier des anniversaires est créé dans ton navigateur. Si tu touches un lien Google Calendar, Google s’ouvre avec cet anniversaire déjà rempli.</p>

      <h2 className="subtitle">Quand tu te connectes avec Google</h2>
      <p>Nous enregistrons ceci pour que tes choix te suivent sur tous tes appareils :</p>
      <ul>
        <li>ton nom, ton adresse e-mail et le numéro d’identification que Google donne à ton compte</li>
        <li>tes stickers, groupes suivis, rappels, votes et encouragements</li>
        <li>si tu crées une carte de fan : ton pseudo, ton animal, sa couleur et sa tenue, le chouchou et la phrase que tu as choisis, tes amis, les demandes d’ami et les personnes que tu bloques</li>
        <li>si tu postules pour aider : le rôle, ce que tu peux faire, tes langues, ton message, la date d’envoi et si nous aimerions que tu nous rejoignes</li>
        <li>si tu demandes à t’occuper d’un groupe : le groupe, la date et si ton pseudo peut s’afficher sur sa page</li>
        <li>si tu rejoins l’équipe : ton rôle, depuis quand, les pseudos que tu masques à la modération, les photos, textes et liens que tu envoies ou gardes en brouillon pour contribuer, lesquels de tes histoires et albums sont sur le site, les pages que tu as aidé à écrire et si ton pseudo peut y apparaître, et tes messages dans le chat de l’équipe, que l’équipe voit avec ton pseudo</li>
        <li>quand tu t’es connecté, et jusqu’à quand tu le restes</li>
      </ul>
      <p>Nous ne gardons pas ta photo Google, et nous ne voyons jamais ton mot de passe Google. Nous ne pouvons pas lire ton Gmail, tes contacts ni rien d’autre dans ton compte Google.</p>
      <p>Les autres visiteurs voient seulement le nombre total de votes et d’encouragements, jamais qui les a envoyés. À côté des encouragements, nous montrons les animaux des derniers fans, sans pseudo.</p>
      <p>Seule l’administration du site lit les candidatures, et elle utilise ton adresse e-mail pour répondre. Tu peux modifier ou retirer la tienne sur <Link href="/apply">la page de candidature</Link>. L’administration voit aussi qui est dans l’équipe et ce que les contributeurs envoient, avec leur adresse e-mail. Une photo ou une info acceptée peut s’afficher sur le site, sans ton nom. Si tu t’occupes d’un groupe et acceptes d’afficher ton pseudo, toutes les personnes qui ouvrent la page de ce groupe voient ton pseudo et ton animal.</p>

      <h2 className="subtitle">Ta carte de fan</h2>
      <p>Une carte de fan est privée jusqu’à ce que tu choisisses de la partager. Tant que tu la partages, toute personne qui a ta carte, ton code QR ou ton lien peut voir ton pseudo, ton animal avec sa couleur et sa tenue, le chouchou et la phrase que tu as choisis, les groupes que tu suis et les stickers de ta collection. Elle ne voit jamais ton vrai nom, ton e-mail, tes votes, tes encouragements ni tes rappels. Les personnes qui contribuent y ont aussi un badge bronze, argent ou or, selon ce qu’elles ont publié sur le site.</p>
      <p>Le code QR contient seulement un lien avec un code aléatoire. Si tu demandes quelqu’un en ami, cette personne voit ton pseudo et ton animal avec sa tenue, même si ta carte est privée. Tes amis continuent de les voir jusqu’à ce que l’un de vous retire l’autre. L’administration du site et nos modérateurs peuvent voir les pseudos et masquer ceux qui ne respectent pas les règles. Les modérateurs voient seulement le pseudo et l’animal.</p>
      <p>Sur <Link href="/fan">ta carte de fan</Link>, tu peux arrêter de partager, créer un nouveau code, bloquer quelqu’un ou supprimer la carte. Les images de ta carte déjà données restent chez les autres, mais l’ancien code ne marche plus. Une personne qui te bloque voit seulement le pseudo et l’animal que tu avais à ce moment-là, jamais les nouveaux.</p>

      <h2 className="subtitle">Quand tu nous écris</h2>
      <p>Si tu utilises la <Link href="/contact">page de contact</Link>, nous gardons le sujet, ton message, la date d’envoi, le code de la carte de fan si tu en signales une, et ton e-mail si tu l’as donné. Seule l’administration du site lit ceci, et utilise l’adresse seulement pour répondre. Ce n’est pas relié à ton compte. Nous supprimons un message quand nous n’en avons plus besoin ou quand tu le demandes.</p>

      <h2 className="subtitle">Cookies</h2>
      <p>Nous utilisons des cookies seulement pour la connexion et pour te garder connecté. Il n’y a ni publicité ni cookies de suivi.</p>

      <h2 className="subtitle">Compter les visites</h2>
      <p>Cloudflare Web Analytics compte les visites, avec ou sans compte, pour que nous sachions quelles pages plaisent. Il note la page, sa vitesse de chargement, le pays, le type d’appareil et de navigateur, et le site qui t’a amené ici. Il n’utilise pas de cookies et n’essaie pas de te reconnaître. Cloudflare efface ton adresse IP après avoir reçu le compte. Nous voyons seulement des totaux, et nous ne les relions pas à ton compte.</p>

      <h2 className="subtitle">Qui d’autre participe</h2>
      <p>Nous ne vendons pas tes informations et ne les partageons pas pour la publicité. Google s’occupe de la connexion, et Gmail transmet notre e-mail de bienvenue si tu rejoins l’équipe. Cloudflare fait fonctionner le site et stocke ses données pour nous. Comme tout hébergeur, il traite les détails techniques de chaque visite, comme ton adresse IP, et nous pouvons voir des journaux techniques de courte durée pour régler des problèmes.</p>

      <h2 className="subtitle">Supprimer tes données</h2>
      <p>Ouvre <Link href="/account">ton compte</Link> et choisis Supprimer mon compte. Ton nom, ton e-mail, tes choix, votes, encouragements, carte de fan, amis, candidature, rôle dans l’équipe, tes envois et brouillons, et tes messages dans le chat de l’équipe sont retirés du site tout de suite. Les photos et les infos déjà acceptées restent sur le site. Des copies peuvent rester dans les sauvegardes automatiques jusqu’à 30 jours. Tu peux aussi retirer Chouchou des applis connectées dans ton compte Google.</p>

      <h2 className="subtitle">Changements</h2>
      <p>Si ce que nous gardons change, nous mettrons à jour cette page et sa date.</p>
    </>
  ),
};

export default async function Page({ params }: Props) {
  return <main className="plain-page">{text[(await params).lang as Lang]}</main>;
}
