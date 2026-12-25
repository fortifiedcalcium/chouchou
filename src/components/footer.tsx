"use client";

import { groups } from "@/lib/data";
import { useAccount } from "@/lib/saved";
import { LangRow, Link, useWords } from "./lang";

// The owner wants this list to stay as it is, so the footer never gets crowded. New groups are on the Groups page only.
const FOOTER_GROUPS = ["blackpink", "izna", "twice", "aespa", "ive", "babymonster", "illit", "le-sserafim", "bts", "stray-kids", "txt", "enhypen"];

export function Footer() {
  const t = useWords();
  const team = useAccount().me?.team;
  const columns = [
    { title: t.explore, links: [[t.groups, "/groups"], [t.birthdays, "/birthdays"], [t.stickers, "/stickers"], [t.poll, "/poll"], [t.search, "/search"]] },
    { title: t.groups, links: groups.filter((g) => FOOTER_GROUPS.includes(g.slug)).map((g) => [g.name, `/groups/${g.slug}`]), wide: true },
    { title: "Chouchou", links: [[t.about, "/about"], [t.account, "/account"], [t.fanCard, "/fan"], team ? [t.tools[team], "/team"] : [t.apply, "/apply"], [t.privacy, "/privacy"], [t.terms, "/terms"]] },
  ];
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Link href="/" aria-label={t.homeLink}><img src="/logo-small.svg" alt="" width={174} height={55} /></Link>
          <p>{t.tagline}</p>
        </div>
        {columns.map(({ title, links, wide }) => (
          <nav key={title} aria-label={t.footerLinks(title)} className={wide ? "footer-links is-wide" : "footer-links"}>
            <h2>{title}</h2>
            <ul>{links.map(([name, href]) => <li key={href}><Link href={href}>{name}</Link></li>)}</ul>
          </nav>
        ))}
        <div className="footer-end">
          <p>{t.fanMade}</p>
          <LangRow />
          <span role="img" aria-label="Anthracite" className="footer-anthracite" />
        </div>
      </div>
    </footer>
  );
}
