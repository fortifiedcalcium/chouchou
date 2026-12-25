import Link from "next/link";
import { groups } from "@/lib/data";

const columns = [
  { title: "Explore", links: [["Groups", "/groups"], ["Birthdays", "/birthdays"], ["Stickers", "/stickers"], ["Poll", "/poll"], ["Search", "/search"]] },
  { title: "Groups", links: groups.map((g) => [g.name, `/groups/${g.slug}`]), wide: true },
  { title: "Chouchou", links: [["About", "/about"], ["My account", "/account"], ["Privacy", "/privacy"], ["Terms", "/terms"]] },
];

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Link href="/" aria-label="Chouchou home"><img src="/logo-small.svg" alt="" width={174} height={55} /></Link>
          <p>Meet every member and collect your favorites.</p>
        </div>
        {columns.map(({ title, links, wide }) => (
          <nav key={title} aria-label={`${title} links`} className={wide ? "footer-links is-wide" : "footer-links"}>
            <h2>{title}</h2>
            <ul>{links.map(([name, href]) => <li key={href}><Link href={href}>{name}</Link></li>)}</ul>
          </nav>
        ))}
        <div className="footer-end">
          <p>Fan-made. Not affiliated with any artist or agency.</p>
          <span role="img" aria-label="Anthracite" className="footer-anthracite" />
        </div>
      </div>
    </footer>
  );
}
