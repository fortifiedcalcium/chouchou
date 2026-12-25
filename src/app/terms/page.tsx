import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Terms" };

export default function Page() {
  return (
    <main className="plain-page">
      <h1 className="title">Terms</h1>
      <p className="muted">Last updated December 25, 2026</p>
      <p>By using Chouchou you agree to these simple rules.</p>

      <h2 className="subtitle">What Chouchou is</h2>
      <p>Chouchou is a free, fan-made site. It is not affiliated with any of the artists or their agencies. Group and artist names belong to their owners.</p>

      <h2 className="subtitle">Your account</h2>
      <p>You sign in with your own Google account, so you need to be old enough to have one where you live. You can delete your Chouchou account at any time on <Link href="/account">your account page</Link>.</p>

      <h2 className="subtitle">Playing fair</h2>
      <p>One person has one vote in each poll. Please do not use bots or extra accounts to change the results, and do not try to break the site or get into other people&apos;s accounts. We may remove votes or accounts that do this.</p>

      <h2 className="subtitle">No promises</h2>
      <p>We try to keep the facts right and the site running, but we cannot promise either. Details about groups can be wrong or out of date, and the site may change or close.</p>

      <h2 className="subtitle">Your information</h2>
      <p>The <Link href="/privacy">privacy page</Link> says what we keep and how to delete it.</p>

      <h2 className="subtitle">Changes</h2>
      <p>If these rules change, we will update this page and its date.</p>
    </main>
  );
}
