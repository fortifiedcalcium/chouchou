"use client";

import { useAccount } from "@/lib/saved";
import { Link, useWords } from "./lang";

// Kept short on purpose (owner's wish): only what the menu, the Groups page and the globe button do not already have.
export function Footer() {
  const t = useWords();
  const team = useAccount().me?.team;
  const links = [[t.about, "/about"], [t.fanCard, "/fan"], team ? [t.tools[team], "/team"] : [t.apply, "/apply"], [t.contact, "/contact"], [t.privacy, "/privacy"], [t.terms, "/terms"]];
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Link href="/" aria-label={t.homeLink}><img loading="lazy" src="/logo-small.svg" alt="" width={174} height={55} /></Link>
          <p>{t.tagline}</p>
        </div>
        <nav aria-label={t.footerLinks("Chouchou")} className="footer-links">
          <ul>{links.map(([name, href]) => <li key={href}><Link href={href}>{name}</Link></li>)}</ul>
        </nav>
        <div className="footer-end">
          <p>{t.fanMade}</p>
          <span role="img" aria-label="Anthracite" className="footer-anthracite" />
        </div>
      </div>
    </footer>
  );
}
