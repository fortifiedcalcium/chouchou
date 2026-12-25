import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Privacy" };

// Keep this true. If the site starts to store or send something new, say so here first.
export default function Page() {
  return (
    <main className="plain-page">
      <h1 className="title">Privacy</h1>
      <p className="muted">Last updated December 25, 2026</p>
      <p>Chouchou is a fan-made site for following girl groups and boy groups. You can use it without an account. This page says what it keeps and why.</p>

      <h2 className="subtitle">Without an account</h2>
      <p>Your stickers, follows, reminders, poll picks and light or dark setting are saved in your own browser. They are not sent to us. Clearing your browser data removes them.</p>

      <h2 className="subtitle">When you sign in with Google</h2>
      <p>We save this so your choices follow you to every device:</p>
      <ul>
        <li>your name, your email address and the ID number Google gives your account</li>
        <li>your stickers, follows, reminders and poll votes</li>
        <li>when you signed in, and until when you stay signed in</li>
      </ul>
      <p>We do not keep your Google photo, and we never see your Google password. We cannot read your Gmail, contacts or anything else in your Google account.</p>
      <p>Other visitors see only the total number of votes, never who voted.</p>

      <h2 className="subtitle">Cookies</h2>
      <p>We use cookies only for signing in and staying signed in. There are no ads and no tracking cookies.</p>

      <h2 className="subtitle">Who else is involved</h2>
      <p>We do not sell your information or share it for advertising. Google handles the sign-in. Cloudflare runs the site and stores its data for us. Like any web host, it handles technical details of each visit, such as your IP address, and we can see short-lived technical logs to fix problems.</p>

      <h2 className="subtitle">Deleting your data</h2>
      <p>Open <Link href="/account">your account</Link> and choose Delete my account. Your name, email, choices and votes are removed from the site right away. Copies in automatic backups can remain for up to 30 days. You can also remove Chouchou from the connected apps in your Google account.</p>

      <h2 className="subtitle">Changes</h2>
      <p>If what we keep changes, we will update this page and its date.</p>
    </main>
  );
}
