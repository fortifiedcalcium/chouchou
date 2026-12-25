import { Mascot } from "@/components/mascot";
import { pageMetadata } from "@/components/shell";
import { Bubble, ButtonLink, Icon } from "@/components/ui";
import type { Lang } from "@/lib/i18n/lang";
import { words } from "@/lib/i18n/words";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props) {
  const lang = (await params).lang as Lang;
  return { ...pageMetadata(lang, "/about", words[lang].about), description: words[lang].aboutDescription };
}

export default async function Page({ params }: Props) {
  const t = words[(await params).lang as Lang];
  return (
    <main className="about">
      <h1 className="title">{t.aboutTitle}</h1>
      <div className="say say-center">
        <Mascot size={140} />
        <Bubble>
          <div className="say-main">{t.aboutMeaning}</div>
          <div className="say-sub">{t.whoIsYours}</div>
        </Bubble>
      </div>
      <p className="about-intro">{t.aboutIntro}</p>
      <div className="about-cards">
        <section className="card about-vision">
          <h2>{t.vision}</h2>
          <p>{t.visionText}</p>
        </section>
        <section className="card">
          <h2>{t.mission}</h2>
          <p>{t.missionText}</p>
        </section>
      </div>
      <section className="about-promises">
        <h2 className="subtitle">{t.care}</h2>
        <ul>
          {t.promises.map(([title, text]) => <li key={title}><b>{title}</b> {text}</li>)}
        </ul>
      </section>
      <section className="about-anthracite">
        <span aria-hidden="true" className="footer-anthracite" />
        <p>{t.partOf}</p>
      </section>
      <div className="row about-links">
        <ButtonLink look="pink" href="/groups">{t.browseGroups}<Icon name="right" /></ButtonLink>
        <ButtonLink href="/poll">{t.voteForFavorite}</ButtonLink>
      </div>
    </main>
  );
}
