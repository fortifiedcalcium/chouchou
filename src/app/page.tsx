import { GroupShowcase } from "@/components/group-showcase";
import { ButtonLink, Icon } from "@/components/ui";
import { sampleGroup } from "@/lib/data";

export default function Home() {
  return (
    <main className="home">
      <div className="hero">
        <h1><img src="/logo.svg" alt="Chouchou" width={720} height={227} /></h1>
        <p>Meet every member and collect your favorites.</p>
        <div className="row">
          <ButtonLink look="pink" href="/groups" className="btn-big">Browse groups<Icon name="right" /></ButtonLink>
          <ButtonLink href="/poll" className="btn-big">Vote for your favorite</ButtonLink>
        </div>
      </div>
      <GroupShowcase group={sampleGroup} heading="h2" />
    </main>
  );
}
