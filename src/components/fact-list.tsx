/** A card with short facts and a link to where they came from. */
export function FactList({ title, facts, source }: { title: string; facts: string[]; source?: string }) {
  if (facts.length === 0) return null;
  return (
    <section className="card fact-list">
      <h2>{title}</h2>
      <ul>{facts.map((fact) => <li key={fact}>{fact}</li>)}</ul>
      {source && <p className="muted">Facts from <a href={source}>Kprofiles</a></p>}
    </section>
  );
}
