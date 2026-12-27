import { Link } from "@/components/lang";
import { pageMetadata } from "@/components/shell";
import type { Lang } from "@/lib/i18n/lang";
import { words } from "@/lib/i18n/words";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props) {
  const lang = (await params).lang as Lang;
  return pageMetadata(lang, "/terms", words[lang].terms);
}

// Change every language together.
const text: Record<Lang, React.ReactNode> = {
  en: (
    <>
      <h1 className="title">Terms</h1>
      <p className="muted">Last updated December 27, 2026</p>
      <p>By using Chouchou you agree to these simple rules.</p>

      <h2 className="subtitle">What Chouchou is</h2>
      <p>Chouchou is a free, fan-made site. It is not affiliated with any of the artists or their agencies. Group and artist names belong to their owners.</p>

      <h2 className="subtitle">Your account</h2>
      <p>You sign in with your own Google account, so you need to be old enough to have one where you live. You can delete your Chouchou account at any time on <Link href="/account">your account page</Link>.</p>

      <h2 className="subtitle">Playing fair</h2>
      <p>One person has one vote in each poll. Please do not use bots or extra accounts to change the results, and do not try to break the site or get into other people&apos;s accounts. We may remove votes or accounts that do this.</p>

      <h2 className="subtitle">Being kind</h2>
      <p>Pick a nickname that is friendly to everyone. No rude words, no contact details, and do not pretend to be an artist, an agency or someone else. Do not send friend requests to bother people. We may hide nicknames or remove accounts that break these rules.</p>

      <h2 className="subtitle">Something wrong?</h2>
      <p>If a photo or a fact should not be here, or a fan breaks these rules, tell us on the <Link href="/contact">Contact page</Link>. If you made a photo or are in it, we take it down when you ask.</p>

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
      <p className="muted">최종 수정일 2026년 12월 27일</p>
      <p>Chouchou를 사용하면 아래의 간단한 규칙에 동의하는 것으로 봐요.</p>

      <h2 className="subtitle">Chouchou는</h2>
      <p>Chouchou는 팬이 만든 무료 사이트예요. 아티스트나 소속사와는 관련이 없어요. 그룹과 아티스트 이름의 권리는 각 소유자에게 있어요.</p>

      <h2 className="subtitle">내 계정</h2>
      <p>본인의 Google 계정으로 로그인하므로, 사는 곳에서 Google 계정을 가질 수 있는 나이여야 해요. Chouchou 계정은 <Link href="/account">내 계정 페이지</Link>에서 언제든 삭제할 수 있어요.</p>

      <h2 className="subtitle">공정하게 즐기기</h2>
      <p>투표마다 한 사람이 한 표를 가져요. 봇이나 추가 계정으로 결과를 바꾸지 말고, 사이트를 망가뜨리거나 다른 사람의 계정에 들어가려고 하지 마세요. 이런 행동을 한 계정이나 투표는 삭제할 수 있어요.</p>

      <h2 className="subtitle">서로 친절하게</h2>
      <p>모두에게 편안한 닉네임을 골라 주세요. 욕설이나 연락처를 쓰지 말고, 아티스트, 소속사, 다른 사람인 척하지 마세요. 친구 신청으로 다른 사람을 괴롭히지 마세요. 규칙을 어긴 닉네임은 가리고, 계정은 삭제할 수 있어요.</p>

      <h2 className="subtitle">문제가 있나요?</h2>
      <p>사이트에 있으면 안 되는 사진이나 정보, 규칙을 어긴 팬을 보면 <Link href="/contact">문의 페이지</Link>에서 알려 주세요. 본인이 찍었거나 본인이 나온 사진은 요청하시면 내려요.</p>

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
      <p className="muted">最終更新日 2026年12月27日</p>
      <p>Chouchouを使うと、次の簡単なルールに同意したことになります。</p>

      <h2 className="subtitle">Chouchouについて</h2>
      <p>Chouchouは、ファンが作った無料のサイトです。アーティストや事務所とは関係ありません。グループ名とアーティスト名の権利は、それぞれの所有者にあります。</p>

      <h2 className="subtitle">アカウント</h2>
      <p>ご自分のGoogleアカウントでログインします。そのため、お住まいの地域でGoogleアカウントを持てる年齢であることが必要です。Chouchouのアカウントは<Link href="/account">マイアカウントのページ</Link>でいつでも削除できます。</p>

      <h2 className="subtitle">フェアに楽しむ</h2>
      <p>投票は、それぞれ1人1票です。ボットや追加のアカウントを使って結果を変えないでください。サイトを壊そうとしたり、ほかの人のアカウントに入ろうとしたりしないでください。このような行為をしたアカウントや票は、削除することがあります。</p>

      <h2 className="subtitle">思いやりを大切に</h2>
      <p>誰もが気持ちよく見られるニックネームを選んでください。乱暴な言葉や連絡先を入れたり、アーティスト、事務所、ほかの人になりすましたりしないでください。友だち申請で人に迷惑をかけないでください。ルールを破ったニックネームは非表示に、アカウントは削除することがあります。</p>

      <h2 className="subtitle">困ったことがあったら</h2>
      <p>ここにあるべきではない写真や情報、ルールを破っているファンを見つけたら、<Link href="/contact">お問い合わせページ</Link>で教えてください。あなたが撮った写真や、あなたが写っている写真は、ご希望があれば削除します。</p>

      <h2 className="subtitle">保証について</h2>
      <p>情報を正しく保ち、サイトを動かし続けるよう努めますが、保証はできません。グループの情報が間違っていたり古かったりすることがあり、サイトが変わったり終了したりすることもあります。</p>

      <h2 className="subtitle">あなたの情報</h2>
      <p><Link href="/privacy">プライバシーのページ</Link>で、保存する内容と削除の方法を説明しています。</p>

      <h2 className="subtitle">変更</h2>
      <p>ルールが変わったときは、このページと日付を更新します。</p>
    </>
  ),
  fil: (
    <>
      <h1 className="title">Mga tuntunin</h1>
      <p className="muted">Huling na-update noong Disyembre 27, 2026</p>
      <p>Sa paggamit ng Chouchou, sumasang-ayon ka sa mga simpleng patakarang ito.</p>

      <h2 className="subtitle">Ano ang Chouchou</h2>
      <p>Ang Chouchou ay libreng site na gawa ng fan. Wala itong kaugnayan sa alinman sa mga artist o sa kanilang ahensya. Pag-aari ng kani-kanilang may-ari ang mga pangalan ng grupo at artist.</p>

      <h2 className="subtitle">Ang account mo</h2>
      <p>Nagsa-sign in ka gamit ang sarili mong Google account, kaya dapat nasa tamang edad ka para magkaroon nito sa lugar kung saan ka nakatira. Puwede mong burahin ang Chouchou account mo kahit kailan sa <Link href="/account">page ng account mo</Link>.</p>

      <h2 className="subtitle">Patas na paglahok</h2>
      <p>Isang tao, isang boto sa bawat botohan. Huwag gumamit ng bot o dagdag na account para baguhin ang resulta, at huwag subukang sirain ang site o pasukin ang account ng iba. Puwede naming alisin ang mga boto o account na gumagawa nito.</p>

      <h2 className="subtitle">Pagiging mabait</h2>
      <p>Pumili ng palayaw na magiliw sa lahat. Walang bastos na salita, walang detalye ng contact, at huwag magpanggap na artist, ahensya o ibang tao. Huwag magpadala ng friend request para mang-istorbo. Puwede naming itago ang mga palayaw o alisin ang mga account na lumalabag sa mga patakarang ito.</p>

      <h2 className="subtitle">May mali ba?</h2>
      <p>Kung may larawan o impormasyong hindi dapat narito, o may fan na lumalabag sa mga patakarang ito, sabihin sa amin sa <Link href="/contact">contact page</Link>. Kung ikaw ang kumuha ng larawan o ikaw ang nasa larawan, aalisin namin ito kapag hiniling mo.</p>

      <h2 className="subtitle">Walang pangako</h2>
      <p>Sinisikap naming panatilihing tama ang impormasyon at gumagana ang site, pero hindi namin ito maipapangako. Puwedeng mali o luma ang mga detalye tungkol sa mga grupo, at puwedeng magbago o magsara ang site.</p>

      <h2 className="subtitle">Ang impormasyon mo</h2>
      <p>Nakasaad sa <Link href="/privacy">page ng privacy</Link> kung ano ang itinatago namin at kung paano ito burahin.</p>

      <h2 className="subtitle">Mga pagbabago</h2>
      <p>Kung magbago ang mga patakarang ito, ia-update namin ang page na ito at ang petsa nito.</p>
    </>
  ),
  id: (
    <>
      <h1 className="title">Ketentuan</h1>
      <p className="muted">Terakhir diperbarui 27 Desember 2026</p>
      <p>Dengan memakai Chouchou, kamu setuju dengan aturan sederhana ini.</p>

      <h2 className="subtitle">Apa itu Chouchou</h2>
      <p>Chouchou adalah situs gratis buatan penggemar. Situs ini tidak terkait dengan artis mana pun atau agensinya. Nama grup dan artis adalah milik pemiliknya masing-masing.</p>

      <h2 className="subtitle">Akunmu</h2>
      <p>Kamu masuk dengan akun Google milikmu sendiri, jadi usiamu harus cukup untuk memilikinya di tempat tinggalmu. Kamu bisa menghapus akun Chouchou kapan saja di <Link href="/account">halaman akunmu</Link>.</p>

      <h2 className="subtitle">Bermain adil</h2>
      <p>Satu orang punya satu vote di setiap voting. Jangan memakai bot atau akun tambahan untuk mengubah hasilnya, dan jangan mencoba merusak situs atau masuk ke akun orang lain. Kami bisa menghapus vote atau akun yang melakukannya.</p>

      <h2 className="subtitle">Bersikap baik</h2>
      <p>Pilih nama panggilan yang ramah untuk semua orang. Tanpa kata kasar, tanpa kontak, dan jangan berpura-pura menjadi artis, agensi atau orang lain. Jangan mengirim permintaan pertemanan untuk mengganggu orang. Kami bisa menyembunyikan nama panggilan atau menghapus akun yang melanggar aturan ini.</p>

      <h2 className="subtitle">Ada yang salah?</h2>
      <p>Kalau ada foto atau fakta yang tidak seharusnya ada di sini, atau fan yang melanggar aturan ini, beri tahu kami di <Link href="/contact">halaman kontak</Link>. Kalau kamu yang mengambil fotonya atau ada di dalamnya, kami akan menghapusnya saat kamu minta.</p>

      <h2 className="subtitle">Tanpa janji</h2>
      <p>Kami berusaha menjaga fakta tetap benar dan situs tetap berjalan, tetapi tidak bisa menjanjikannya. Detail tentang grup bisa salah atau sudah lama, dan situs ini bisa berubah atau ditutup.</p>

      <h2 className="subtitle">Informasimu</h2>
      <p><Link href="/privacy">Halaman privasi</Link> menjelaskan apa yang kami simpan dan cara menghapusnya.</p>

      <h2 className="subtitle">Perubahan</h2>
      <p>Kalau aturan ini berubah, kami akan memperbarui halaman ini dan tanggalnya.</p>
    </>
  ),
  es: (
    <>
      <h1 className="title">Condiciones</h1>
      <p className="muted">Última actualización: 27 de diciembre de 2026</p>
      <p>Al usar Chouchou aceptas estas reglas sencillas.</p>

      <h2 className="subtitle">Qué es Chouchou</h2>
      <p>Chouchou es un sitio gratuito hecho por fans. No tiene relación con ninguno de los artistas ni con sus agencias. Los nombres de los grupos y artistas pertenecen a sus dueños.</p>

      <h2 className="subtitle">Tu cuenta</h2>
      <p>Inicias sesión con tu propia cuenta de Google, así que debes tener la edad necesaria para tener una donde vives. Puedes eliminar tu cuenta de Chouchou cuando quieras en <Link href="/account">la página de tu cuenta</Link>.</p>

      <h2 className="subtitle">Juego limpio</h2>
      <p>Cada persona tiene un voto en cada votación. No uses bots ni cuentas extra para cambiar los resultados, y no intentes dañar el sitio ni entrar en cuentas de otras personas. Podemos quitar los votos o las cuentas que lo hagan.</p>

      <h2 className="subtitle">Amabilidad</h2>
      <p>Elige un apodo agradable para todos. Sin groserías, sin datos de contacto y sin hacerte pasar por un artista, una agencia u otra persona. No envíes solicitudes de amistad para molestar. Podemos ocultar apodos o eliminar cuentas que no cumplan estas reglas.</p>

      <h2 className="subtitle">¿Algo está mal?</h2>
      <p>Si una foto o un dato no debería estar aquí, o un fan no cumple estas reglas, dínoslo en la <Link href="/contact">página de contacto</Link>. Si hiciste la foto o sales en ella, la quitamos cuando lo pidas.</p>

      <h2 className="subtitle">Sin promesas</h2>
      <p>Intentamos que los datos sean correctos y que el sitio funcione, pero no podemos prometerlo. Los detalles sobre los grupos pueden estar mal o anticuados, y el sitio puede cambiar o cerrar.</p>

      <h2 className="subtitle">Tu información</h2>
      <p>La <Link href="/privacy">página de privacidad</Link> dice qué guardamos y cómo eliminarlo.</p>

      <h2 className="subtitle">Cambios</h2>
      <p>Si estas reglas cambian, actualizaremos esta página y su fecha.</p>
    </>
  ),
  fr: (
    <>
      <h1 className="title">Conditions</h1>
      <p className="muted">Dernière mise à jour le 27 décembre 2026</p>
      <p>En utilisant Chouchou, tu acceptes ces règles simples.</p>

      <h2 className="subtitle">Ce qu’est Chouchou</h2>
      <p>Chouchou est un site gratuit fait par des fans. Il n’a aucun lien avec les artistes ni avec leurs agences. Les noms des groupes et des artistes appartiennent à leurs propriétaires.</p>

      <h2 className="subtitle">Ton compte</h2>
      <p>Tu te connectes avec ton propre compte Google : tu dois donc avoir l’âge d’en avoir un là où tu vis. Tu peux supprimer ton compte Chouchou à tout moment sur <Link href="/account">la page de ton compte</Link>.</p>

      <h2 className="subtitle">Jouer franc jeu</h2>
      <p>Une personne a un vote dans chaque scrutin. N’utilise pas de robots ni de comptes supplémentaires pour changer les résultats, et n’essaie pas d’abîmer le site ni d’entrer dans le compte des autres. Nous pouvons retirer les votes ou les comptes qui le font.</p>

      <h2 className="subtitle">Rester bienveillant</h2>
      <p>Choisis un pseudo agréable pour tout le monde. Pas de gros mots, pas de coordonnées, et ne te fais pas passer pour un artiste, une agence ou quelqu’un d’autre. N’envoie pas de demandes d’ami pour embêter les gens. Nous pouvons masquer les pseudos ou supprimer les comptes qui ne respectent pas ces règles.</p>

      <h2 className="subtitle">Un problème ?</h2>
      <p>Si une photo ou une info ne devrait pas être ici, ou si un fan ne respecte pas ces règles, dis-le-nous sur la <Link href="/contact">page de contact</Link>. Si tu as pris la photo ou si tu es dessus, nous la retirons quand tu le demandes.</p>

      <h2 className="subtitle">Pas de promesses</h2>
      <p>Nous essayons de garder des infos justes et un site qui fonctionne, mais nous ne pouvons pas le promettre. Les détails sur les groupes peuvent être faux ou dépassés, et le site peut changer ou fermer.</p>

      <h2 className="subtitle">Tes informations</h2>
      <p>La <Link href="/privacy">page de confidentialité</Link> dit ce que nous gardons et comment le supprimer.</p>

      <h2 className="subtitle">Changements</h2>
      <p>Si ces règles changent, nous mettrons à jour cette page et sa date.</p>
    </>
  ),
};

export default async function Page({ params }: Props) {
  return <main className="plain-page">{text[(await params).lang as Lang]}</main>;
}
