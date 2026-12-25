"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Mascot } from "@/components/mascot";
import { Bubble, Button, ButtonLink, Icon } from "@/components/ui";
import { leave, signIn, useAccount } from "@/lib/saved";

const never = () => () => {};

function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true">
      <path fill="var(--google-red)" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="var(--google-blue)" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="var(--google-yellow)" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="var(--google-green)" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

export function Account() {
  const { me } = useAccount();
  const [busy, setBusy] = useState(false);
  const [sure, setSure] = useState(false);
  const [problem, setProblem] = useState("");
  // Google sends people back here with ?error= when they cancel or something fails.
  const cameBackWithError = useSyncExternalStore(never, () => new URLSearchParams(window.location.search).has("error"), () => false);
  const shown = problem || (cameBackWithError && !me?.user ? "Google sign-in did not finish. Please try again." : "");

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setProblem("");
    try {
      await action();
    } catch {
      setProblem("That did not work. Please try again.");
    }
    setBusy(false);
  }

  if (!me) return <div className="account" aria-busy="true"><Mascot size={150} /><h1 className="title">My account</h1></div>;

  if (!me.user) {
    return (
      <div className="account">
        <Mascot size={150} />
        <h1 className="title">{me.login ? "Sign in" : "My account"}</h1>
        <p>{me.login ? "Keep your stickers, follows and reminders on every device, and make your vote count." : "Sign-in is not ready yet. Your choices are saved in this browser for now."}</p>
        <p role="alert" className="account-problem">{shown}</p>
        {me.login && <Button className="btn-google" disabled={busy} onClick={() => run(signIn)}><GoogleLogo />Sign in with Google</Button>}
        {me.login && <p className="muted account-small">Chouchou keeps only your name, email and account ID from Google. What you already picked in this browser moves to your account. <Link href="/privacy">How we handle your data</Link></p>}
      </div>
    );
  }

  return (
    <div className="account">
      <Mascot size={150} />
      <h1 className="title">Hi, {me.user.name}!</h1>
      <p className="muted">{me.user.email}</p>
      <p role="alert" className="account-problem">{shown}</p>
      <div className="row">
        <ButtonLink look="pink" href="/stickers">Open my sheet<Icon name="right" /></ButtonLink>
        <Button disabled={busy} onClick={() => run(() => leave("sign-out"))}>Sign out</Button>
      </div>
      {sure ? (
        <Bubble className="account-delete">
          <div className="say-main">Delete your account?</div>
          <div>Your stickers, follows, reminders and vote will be gone for good.</div>
          <div className="row">
            <Button look="quiet" disabled={busy} onClick={() => run(async () => { await leave("delete"); setSure(false); })}>Yes, delete it</Button>
            <Button look="pink" disabled={busy} onClick={() => setSure(false)}>Keep it</Button>
          </div>
        </Bubble>
      ) : (
        <button type="button" className="text-button" onClick={() => setSure(true)}>Delete my account</button>
      )}
    </div>
  );
}
