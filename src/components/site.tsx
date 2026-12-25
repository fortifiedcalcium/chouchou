"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useAccount } from "@/lib/saved";
import { skies } from "@/lib/sky";
import { STAR_24 } from "./art";
import { Icon, Star, type IconName } from "./ui";

const pages: { href: string; label: string; icon: IconName | "star" }[] = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/groups", label: "Groups", icon: "groups" },
  { href: "/birthdays", label: "Birthdays", icon: "birthdays" },
  { href: "/stickers", label: "Stickers", icon: "star" },
  { href: "/poll", label: "Poll", icon: "poll" },
];

const isCurrent = (href: string, path: string) => (href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`));

function Menu({ className }: { className: string }) {
  const path = usePathname();
  return (
    <nav aria-label="Main" className={className}>
      {pages.map((p) => (
        <Link key={p.href} href={p.href} aria-current={isCurrent(p.href, path) ? "page" : undefined}>
          <span className="menu-icon">
            {p.icon === "star" ? <Star size={25} stroke={2.5} /> : <Icon name={p.icon} size={25} stroke={2.5} />}
          </span>
          {p.label}
        </Link>
      ))}
    </nav>
  );
}

// Both versions are in the page and CSS shows the right one, so there is no flash while loading.
function ThemeSwitch() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button type="button" className="btn btn-surface theme-switch" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
      <span className="when-dark"><Icon name="sun" /><span className="theme-word"><span className="vh">Switch to </span>Light<span className="vh"> mode</span></span></span>
      <span className="when-light"><Icon name="moon" /><span className="theme-word"><span className="vh">Switch to </span>Dark<span className="vh"> mode</span></span></span>
    </button>
  );
}

function AccountLink() {
  const { me } = useAccount();
  const name = me?.user?.name;
  return (
    <Link href="/account" aria-label={name ? "My account" : "Sign in"} className="btn btn-surface round account-link">
      {name ? <span aria-hidden="true">{[...name][0].toUpperCase()}</span> : <Icon name="person" />}
    </Link>
  );
}

/** Shows up only when a choice could not be saved to the account. */
export function Problem() {
  const { problem } = useAccount();
  return <div role="alert" className="problem">{problem}</div>;
}

export function Header() {
  const home = usePathname() === "/";
  return (
    <header className={home ? "site-header on-home" : "site-header"}>
      <Link href="/" aria-label="Chouchou home" className="site-logo">
        <img src="/logo.svg" alt="" className="logo-desktop" />
        <img src="/logo-small.svg" alt="" className="logo-phone" />
      </Link>
      <div className="site-tools">
        <Menu className="top-menu" />
        <ThemeSwitch />
        <AccountLink />
        <Link href="/search" aria-label="Search" className="btn btn-pink round search-link"><Icon name="search" size={24} /></Link>
      </div>
    </header>
  );
}

export const BottomMenu = () => <Menu className="bottom-menu" />;

export function Sky() {
  const [, first, , member] = usePathname().split("/");
  const sky = skies[member ? "member" : first] ?? skies.home;
  return (
    <svg viewBox={`0 0 1280 ${sky.height}`} width="1280" height={sky.height} aria-hidden="true" className="sky">
      {sky.stars.map(([x, y, size]) => <path key={`${x} ${y}`} d={STAR_24} transform={`translate(${x} ${y}) scale(${size / 24})`} />)}
      {sky.dots.map(([x, y]) => <circle key={`${x} ${y}`} cx={x} cy={y} r="3" />)}
    </svg>
  );
}
