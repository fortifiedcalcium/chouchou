import { Link } from "@/components/lang";
import { pageMetadata } from "@/components/shell";
import type { Lang } from "@/lib/i18n/lang";
import { words } from "@/lib/i18n/words";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props) {
  const lang = (await params).lang as Lang;
  return pageMetadata(lang, "/terms", words[lang].terms);
}

// Change all three languages together.
const text: Record<Lang, React.ReactNode> = {
  en: (
    <>
      <h1 className="title">Terms</h1>
      <p className="muted">Last updated December 25, 2026</p>
      <p>By using Chouchou you agree to these simple rules.</p>

      <h2 className="subtitle">What Chouchou is</h2>
      <p>Chouchou is a free, fan-made site. It is not affiliated with any of the artists or their agencies. Group and artist names belong to their owners.</p>

      <h2 className="subtitle">Your account</h2>
      <p>You sign in with your own Google account, so you need to be old enough to have one where you live. You can delete your Chouchou account at any time on <Link href="/account">your account page</Link>.</p>

      <h2 className="subtitle">Playing fair</h2>
      <p>One person has one vote in each poll. Please do not use bots or extra accounts to change the results, and do not try to break the site or get into other people&apos;s accounts. We may remove votes or accounts that do this.</p>

      <h2 className="subtitle">Being kind</h2>
      <p>Pick a nickname that is friendly to everyone. No rude words, no contact details, and do not pretend to be an artist, an agency or someone else. Do not send friend requests to bother people. We may hide nicknames or remove accounts that break these rules.</p>

      <h2 className="subtitle">No promises</h2>
      <p>We try to keep the facts right and the site running, but we cannot promise either. Details about groups can be wrong or out of date, and the site may change or close.</p>

      <h2 className="subtitle">Your information</h2>
      <p>The <Link href="/privacy">privacy page</Link> says what we keep and how to delete it.</p>

      <h2 className="subtitle">Changes</h2>
      <p>If these rules change, we will update this page and its date.</p>
    </>
  ),
  ko: (
    <>
      <h1 className="title">이용약관</h1>
      <p className="muted">최종 수정일 2026년 12월 25일</p>
      <p>Chouchou를 사용하면 아래의 간단한 규칙에 동의하는 것으로 봐요.</p>

      <h2 className="subtitle">Chouchou는</h2>
      <p>Chouchou는 팬이 만든 무료 사이트예요. 아티스트나 소속사와는 관련이 없어요. 그룹과 아티스트 이름의 권리는 각 소유자에게 있어요.</p>

      <h2 className="subtitle">내 계정</h2>
      <p>본인의 Google 계정으로 로그인하므로, 사는 곳에서 Google 계정을 가질 수 있는 나이여야 해요. Chouchou 계정은 <Link href="/account">내 계정 페이지</Link>에서 언제든 삭제할 수 있어요.</p>

      <h2 className="subtitle">공정하게 즐기기</h2>
      <p>투표마다 한 사람이 한 표를 가져요. 봇이나 추가 계정으로 결과를 바꾸지 말고, 사이트를 망가뜨리거나 다른 사람의 계정에 들어가려고 하지 마세요. 이런 행동을 한 계정이나 투표는 삭제할 수 있어요.</p>

      <h2 className="subtitle">서로 친절하게</h2>
      <p>모두에게 편안한 닉네임을 골라 주세요. 욕설이나 연락처를 쓰지 말고, 아티스트, 소속사, 다른 사람인 척하지 마세요. 친구 신청으로 다른 사람을 괴롭히지 마세요. 규칙을 어긴 닉네임은 가리고, 계정은 삭제할 수 있어요.</p>

      <h2 className="subtitle">보장하지 않는 것</h2>
      <p>정보를 정확하게 유지하고 사이트를 잘 운영하려고 노력하지만, 보장할 수는 없어요. 그룹 정보가 틀리거나 오래됐을 수 있고, 사이트가 바뀌거나 문을 닫을 수도 있어요.</p>

      <h2 className="subtitle">내 정보</h2>
      <p><Link href="/privacy">개인정보 페이지</Link>에서 무엇을 보관하고 어떻게 삭제하는지 볼 수 있어요.</p>

      <h2 className="subtitle">변경</h2>
      <p>규칙이 바뀌면 이 페이지와 날짜를 고칠게요.</p>
    </>
  ),
  ja: (
    <>
      <h1 className="title">利用規約</h1>
      <p className="muted">最終更新日 2026年12月25日</p>
      <p>Chouchouを使うと、次の簡単なルールに同意したことになります。</p>

      <h2 className="subtitle">Chouchouについて</h2>
      <p>Chouchouは、ファンが作った無料のサイトです。アーティストや事務所とは関係ありません。グループ名とアーティスト名の権利は、それぞれの所有者にあります。</p>

      <h2 className="subtitle">アカウント</h2>
      <p>ご自分のGoogleアカウントでログインします。そのため、お住まいの地域でGoogleアカウントを持てる年齢であることが必要です。Chouchouのアカウントは<Link href="/account">マイアカウントのページ</Link>でいつでも削除できます。</p>

      <h2 className="subtitle">フェアに楽しむ</h2>
      <p>投票は、それぞれ1人1票です。ボットや追加のアカウントを使って結果を変えないでください。サイトを壊そうとしたり、ほかの人のアカウントに入ろうとしたりしないでください。このような行為をしたアカウントや票は、削除することがあります。</p>

      <h2 className="subtitle">思いやりを大切に</h2>
      <p>誰もが気持ちよく見られるニックネームを選んでください。乱暴な言葉や連絡先を入れたり、アーティスト、事務所、ほかの人になりすましたりしないでください。友だち申請で人に迷惑をかけないでください。ルールを破ったニックネームは非表示に、アカウントは削除することがあります。</p>

      <h2 className="subtitle">保証について</h2>
      <p>情報を正しく保ち、サイトを動かし続けるよう努めますが、保証はできません。グループの情報が間違っていたり古かったりすることがあり、サイトが変わったり終了したりすることもあります。</p>

      <h2 className="subtitle">あなたの情報</h2>
      <p><Link href="/privacy">プライバシーのページ</Link>で、保存する内容と削除の方法を説明しています。</p>

      <h2 className="subtitle">変更</h2>
      <p>ルールが変わったときは、このページと日付を更新します。</p>
    </>
  ),
};

export default async function Page({ params }: Props) {
  return <main className="plain-page">{text[(await params).lang as Lang]}</main>;
}
