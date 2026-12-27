/** Tells search engines what the page is about (`src/lib/seo.ts`). Visitors do not see it. */
export const Labels = ({ of }: { of: object }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(of).replaceAll("<", "\\u003c") }} />;
