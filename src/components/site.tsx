"use client";

import { useTheme } from "next-themes";
import { useOwner } from "@/lib/owner";
import { useAccount } from "@/lib/saved";
import { skies } from "@/lib/sky";
import { AnimalFace, STAR_24 } from "./art";
import { colorsOf } from "./fan-look";
import { LangSwitch, Link, usePath, useWords } from "./lang";
import { PhoneLogo } from "./logo";
import { Icon, Star, type IconName } from "./ui";

const pages: { href: string; label: "home" | "groups" | "birthdays" | "stickers" | "poll"; icon: IconName | "star" }[] = [
  { href: "/", label: "home", icon: "home" },
  { href: "/groups", label: "groups", icon: "groups" },
  { href: "/birthdays", label: "birthdays", icon: "birthdays" },
  { href: "/stickers", label: "stickers", icon: "star" },
  { href: "/poll", label: "poll", icon: "poll" },
];

const isCurrent = (href: string, path: string) => (href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`));

function Menu({ className }: { className: string }) {
  const path = usePath();
  const t = useWords();
  return (
    <nav aria-label={t.mainMenu} className={className}>
      {pages.map((p) => (
        <Link key={p.href} href={p.href} aria-current={isCurrent(p.href, path) ? "page" : undefined}>
          <span className="menu-icon">
            {p.icon === "star" ? <Star size={25} stroke={2.5} /> : <Icon name={p.icon} size={25} stroke={2.5} />}
          </span>
          {t[p.label]}
        </Link>
      ))}
    </nav>
  );
}

// Both versions are in the page and CSS shows the right one, so there is no flash while loading.
export function ThemeSwitch() {
  const { resolvedTheme, setTheme } = useTheme();
  const t = useWords();
  return (
    <button type="button" className="btn btn-surface theme-switch" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
      <span className="when-dark"><Icon name="sun" /><span className="theme-word" aria-hidden="true">{t.light}</span><span className="vh">{t.toLight}</span></span>
      <span className="when-light"><Icon name="moon" /><span className="theme-word" aria-hidden="true">{t.dark}</span><span className="vh">{t.toDark}</span></span>
    </button>
  );
}

function AccountLink() {
  const { me } = useAccount();
  const t = useWords();
  const name = me?.user?.name;
  const asks = me?.asks ?? 0;
  return (
    <Link href="/account" aria-label={name ? (asks ? `${t.account}, ${t.newAsks(asks)}` : t.account) : t.signIn} className="btn btn-surface round account-link">
      {me?.face ? <span className="account-face" style={{ background: colorsOf(me.face.color).tint }}><AnimalFace animal={me.face.animal} wears={me.face.wears} size={36} /></span> : name ? <span aria-hidden="true">{[...name][0].toUpperCase()}</span> : <Icon name="person" />}
      {asks > 0 && <span aria-hidden="true" className="asks-dot">{asks}</span>}
    </Link>
  );
}

/** One button on every page for the owner or a moderator. The owner's page has everything a moderator has, so nobody gets two. */
function ToolsLink() {
  const team = useAccount().me?.team;
  const owner = useOwner();
  const path = usePath();
  const t = useWords();
  if (!owner && team !== "moderator") return null;
  const [href, name, icon] = owner ? (["/admin", "Admin", "crown"] as const) : (["/team", t.tools.moderator, "shield"] as const);
  return <Link href={href} aria-label={name} title={name} aria-current={path === href ? "page" : undefined} className="btn btn-surface round tools-link"><Icon name={icon} /></Link>;
}

/** Shows up only when a choice could not be saved to the account. */
export function Problem() {
  const { problem } = useAccount();
  const t = useWords();
  return <div role="alert" className="problem">{problem && t.notSaved}</div>;
}

const hasSearchBar = ["/", "/groups", "/search"];

export function Header() {
  const path = usePath();
  const home = path === "/";
  const t = useWords();
  return (
    <header className={home ? "site-header on-home" : "site-header"}>
      <Link href="/" aria-label={t.homeLink} className="site-logo">
        <img loading="lazy" src="/logo.svg" alt="" className="logo-desktop" />
        <PhoneLogo />
      </Link>
      <div className="site-tools">
        <Menu className="top-menu" />
        <LangSwitch />
        <ThemeSwitch />
        <ToolsLink />
        <AccountLink />
        {/* Pages with a search bar get no search button: one search per page. */}
        {!hasSearchBar.includes(path) && <Link href="/search" aria-label={t.search} className="btn btn-pink round search-link"><Icon name="search" size={24} /></Link>}
      </div>
    </header>
  );
}

export const BottomMenu = () => <Menu className="bottom-menu" />;

export function Sky() {
  const [, first, , member] = usePath().split("/");
  const sky = skies[member ? "member" : first] ?? skies.home;
  return (
    <svg viewBox={`0 0 1280 ${sky.height}`} width="1280" height={sky.height} aria-hidden="true" className="sky">
      {sky.stars.map(([x, y, size]) => <path key={`${x} ${y}`} d={STAR_24} transform={`translate(${x} ${y}) scale(${size / 24})`} />)}
      {sky.dots.map(([x, y]) => <circle key={`${x} ${y}`} cx={x} cy={y} r="3" />)}
    </svg>
  );
}
