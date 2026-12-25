import { Mascot } from "@/components/mascot";
import { ButtonLink, Icon } from "@/components/ui";

export default function NotFound() {
  return (
    <main>
      <div className="empty no-star">
        <Mascot size={160} mood="wow" />
        <h1>No star found</h1>
        <p>This page does not exist.</p>
        <ButtonLink look="pink" href="/groups">See all groups<Icon name="right" /></ButtonLink>
      </div>
    </main>
  );
}
