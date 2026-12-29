import { celebrate } from "@/lib/feel";
import { STAR_24 } from "./art";
import { Link } from "./lang";

const paths = {
  home: <path d="M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6" />,
  groups: <><circle cx="8" cy="8" r="3.5" /><circle cx="17" cy="9" r="2.8" /><path d="M2 20c0-8 12-8 12 0M16 15c4 0 6 2 6 5" /></>,
  birthdays: <path d="M4 20v-8h16v8zM8 12V8M12 12V8M16 12V8" />,
  poll: <path d="M12 20S3 14 3 8.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 9 2.5C21 14 12 20 12 20z" />,
  sun: <><circle cx="12" cy="12" r="4.5" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19" /></>,
  moon: <path d="M20 14A8.5 8.5 0 1 1 10 4a7 7 0 0 0 10 10z" />,
  search: <><circle cx="10" cy="10" r="6.5" /><path d="M15 15l6 6" /></>,
  left: <path d="M14 5l-7 7 7 7" />,
  right: <path d="M10 5l7 7-7 7" />,
  person: <><circle cx="12" cy="8" r="4.5" /><path d="M4 21c0-9 16-9 16 0" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18" /></>,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  facebook: <path d="M18 2.500h-3a5 5 0 0 0-5 5V10H7v4h3v7.500h4V14h3l1-4h-4V7.500a1 1 0 0 1 1-1h3z" />,
  instagram: <><rect x="3" y="3" width="18" height="18" rx="5.5" /><circle cx="12" cy="12" r="4" /><path d="M17 7h.01" /></>,
  tiktok: <path d="M13 3v12.5a4 4 0 1 1-4-4M13 3c.4 3 2.6 5 6 5.2" />,
  youtube: <><rect x="2" y="5" width="20" height="14" rx="4.5" /><path d="M10.5 9.5v5l4-2.5z" fill="currentColor" /></>,
  music: <><path d="M9 18V5l11-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="17" cy="16" r="3" /></>,
  crown: <path d="M3 18V7l5 4 4-7 4 7 5-4v11z" />,
  balloon: <path d="M12 16c-4 0-6-4-6-7.500a6 6 0 0 1 12 0c0 3.500-2 7.500-6 7.500zM12 16v5M10 21h4" />,
  pencil: <path d="M4 20l1-5L16 4l4 4L9 19zM13.5 6.500l4 4" />,
  shield: <path d="M12 3l8 3v6c0 5-4 8-8 9.500C8 20 4 17 4 12V6zM8.500 12l2.500 2.500 4.500-5" />,
  camera: <><path d="M3 8h4l2-3h6l2 3h4v11H3z" /><circle cx="12" cy="13" r="3.5" /></>,
  inbox: <path d="M4 13l3-8h10l3 8v6H4zM4 13h5l1 3h4l1-3h5" />,
  chat: <path d="M4 5h16v11H11l-5 4v-4H4zM8 10.500h.01M12 10.500h.01M16 10.500h.01" />,
  flag: <path d="M6 21V4M6 5c4-3 7 3 12 0v9c-5 3-8-3-12 0" />,
  star: <path d={STAR_24} transform="translate(1.200 1.200) scale(0.9)" />,
  bell: <path d="M6 17V11a6 6 0 0 1 12 0v6l2 1H4zM10 21h4" />,
};
export type IconName = keyof typeof paths;

export function Icon({ name, size = 22, stroke = 2.8 }: { name: IconName; size?: number; stroke?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className={`icon icon-${name}`} strokeWidth={stroke}>
      {paths[name]}
    </svg>
  );
}

/** The four-point star used on Collect, Follow and Vote. Yellow when on. */
export function Star({ on = false, size = 24, stroke = 2 }: { on?: boolean; size?: number; stroke?: number }) {
  return (
    <svg viewBox="-2 -2 28 28" width={size} height={size} aria-hidden="true" className={on ? "star is-on" : "star"}>
      <path d={STAR_24} fill={on ? "var(--yellow)" : "none"} stroke="currentColor" strokeWidth={stroke} strokeLinejoin="round" />
    </svg>
  );
}

type Look = "pink" | "surface" | "quiet" | "outline" | "track";
type Extra = { look?: Look; className?: string; children: React.ReactNode };
const cls = (look: Look, className?: string) => ["btn", `btn-${look}`, className].filter(Boolean).join(" ");

export function Button({ look = "surface", className, children, ...rest }: Extra & React.ComponentProps<"button">) {
  return <button type="button" {...rest} className={cls(look, className)}>{children}</button>;
}

export function ButtonLink({ look = "surface", className, children, href }: Extra & { href: string }) {
  return <Link href={href} className={cls(look, className)}>{children}</Link>;
}

/** Collect, Follow and Vote. `name` is the full label for screen readers. `last` marks the tap that finishes a sheet. */
export function StarButton({ on, yes, no, name, last, onLook = "pink", offLook = "surface", onClick }: {
  on: boolean; yes: string; no: string; name?: string; last?: boolean; onLook?: Look; offLook?: Look; onClick: () => void;
}) {
  const label = on ? yes : no;
  return (
    <Button look={on ? onLook : offLook} className="btn-star" aria-pressed={on} aria-label={name} onClick={(e) => { if (!on) celebrate(e.currentTarget, last); onClick(); }}>
      <Star on={on} />
      {label}
    </Button>
  );
}

export function Bubble({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={["bubble", className].filter(Boolean).join(" ")}>
      <svg viewBox="0 0 34 40" aria-hidden="true" className="bubble-tail">
        <path d="M34 2C28 16 16 24 2 24c14 6 26 8 32 14z" fill="var(--bubble)" />
      </svg>
      {children}
    </div>
  );
}

export function Bar({ percent }: { percent: number }) {
  return <div aria-hidden="true" className="bar"><div style={{ width: `${percent}%` }} /></div>;
}

export function SearchBox({ id, label, clear, placeholder, value, onChange, onEnter }: {
  id: string; label: string; clear: string; placeholder: string; value: string; onChange: (value: string) => void; onEnter?: () => void;
}) {
  return (
    <form role="search" className="search" onSubmit={(e) => { e.preventDefault(); onEnter?.(); }}>
      <label htmlFor={id} className="vh">{label}</label>
      <Icon name="search" size={24} />
      <input id={id} placeholder={placeholder} autoComplete="off" enterKeyHint="search" value={value} onChange={(e) => onChange(e.target.value)} />
      {value !== "" && (
        <button type="button" aria-label={clear} className="search-clear" onClick={() => { onChange(""); document.getElementById(id)?.focus(); }}>
          <Icon name="close" />
        </button>
      )}
    </form>
  );
}
