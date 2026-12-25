import { Link } from "./lang";
import { Icon } from "./ui";

export const Results = ({ found }: { found: { name: string; kind: string; href: string }[] }) => (
  <ul className="results">
    {found.map((x) => (
      <li key={x.href}><Link href={x.href}><span><b>{x.name}</b><span className="muted">{x.kind}</span></span><Icon name="right" /></Link></li>
    ))}
  </ul>
);
