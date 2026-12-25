import type { Metadata } from "next";
import { Mascot } from "@/components/mascot";
import { Bubble, ButtonLink, Icon } from "@/components/ui";

export const metadata: Metadata = { title: "About", description: "What Chouchou is for: its vision and its mission." };

export default function Page() {
  return (
    <main className="about">
      <h1 className="title">About Chouchou</h1>
      <div className="say say-center">
        <Mascot size={140} />
        <Bubble>
          <div className="say-main">Chouchou is French for “the favorite one”.</div>
          <div className="say-sub">Who is yours?</div>
        </Bubble>
      </div>
      <p className="about-intro">Chouchou is a fan-made home for people who love girl groups and boy groups, wherever those groups come from.</p>
      <div className="about-cards">
        <section className="card about-vision">
          <h2>Our vision</h2>
          <p>One happy home for every fan and every favorite, from any group in the world.</p>
        </section>
        <section className="card">
          <h2>Our mission</h2>
          <p>To make it easy and fun to meet every member, collect your favorites and cheer for them.</p>
        </section>
      </div>
      <section className="about-promises">
        <h2 className="subtitle">What we care about</h2>
        <ul>
          <li><b>Honest votes.</b> Every count starts at zero, and each person gets one vote per group.</li>
          <li><b>Respect for the members.</b> We share facts and say where they came from. No rumors and no private lives.</li>
          <li><b>Room for everyone.</b> You can look around and collect without an account, and there are no ads.</li>
        </ul>
      </section>
      <section className="about-anthracite">
        <span aria-hidden="true" className="footer-anthracite" />
        <p>Chouchou is part of Anthracite Systems.</p>
      </section>
      <div className="row about-links">
        <ButtonLink look="pink" href="/groups">Browse groups<Icon name="right" /></ButtonLink>
        <ButtonLink href="/poll">Vote for your favorite</ButtonLink>
      </div>
    </main>
  );
}
