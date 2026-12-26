// Sends one email through the owner's Gmail account for Chouchou, with an app password. Both are secrets: the repo is public.
export type Socket = { readable: ReadableStream<Uint8Array>; writable: WritableStream<Uint8Array>; close(): Promise<void> };
type Mail = { to: string; subject: string; text: string; html: string };

const ADDRESS = /^[^\s<>"(),:;@\\]+@[^\s<>"(),:;@\\]+$/;
const PATIENCE = 10_000;
const base64 = (text: string) => btoa(String.fromCharCode(...new TextEncoder().encode(text)));

/** Quoted-printable: plain letters stay readable, which spam filters like better than base64. Lines stay short, and none starts with a dot. */
export const quoted = (text: string) => text.split("\n").map((line) => {
  let row = "";
  let out = "";
  const units = [...line].map((c, i, all) => (/[!-<>-~]/.test(c) || (c === " " && i < all.length - 1) ? c : [...new TextEncoder().encode(c)].map((b) => `=${b.toString(16).toUpperCase().padStart(2, "0")}`).join("")));
  for (const unit of units) {
    if (row.length + unit.length > 75) { out += `${row}=\r\n`; row = ""; }
    row += row === "" && unit === "." ? "=2E" : unit;
  }
  return out + row;
}).join("\r\n");

export const mailIsOn = (env: CloudflareEnv) => Boolean(env.GMAIL_ADDRESS && env.GMAIL_APP_PASSWORD);

async function gmail(): Promise<Socket> {
  // Only the Cloudflare runtime has this module, so the build must leave it alone.
  const { connect } = await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ "cloudflare:sockets");
  return connect({ hostname: "smtp.gmail.com", port: 465 }, { secureTransport: "on", allowHalfOpen: false });
}

/** Talks to Gmail one line at a time: each step waits for the answer it should get. */
async function talk(socket: Socket, from: string, password: string, { to, subject, text, html }: Mail) {
  const reader = socket.readable.getReader();
  const writer = socket.writable.getWriter();
  const decoder = new TextDecoder();
  let heard = "";
  async function hear(code: string) {
    // An answer can have several lines. Only the last has a space after its number.
    let last;
    while (!(last = heard.match(/^(\d{3})(?: .*)?\r\n/m))) {
      const { value, done } = await reader.read();
      if (done) throw new Error("Gmail hung up");
      heard += decoder.decode(value, { stream: true });
    }
    heard = heard.slice(last.index! + last[0].length);
    if (last[1] !== code) throw new Error(`Gmail said ${last[1]} instead of ${code}`);
  }
  async function say(line: string, code: string) {
    await writer.write(new TextEncoder().encode(`${line}\r\n`));
    await hear(code);
  }
  await hear("220");
  await say("EHLO mychouchou.pages.dev", "250");
  await say(`AUTH PLAIN ${base64(`\0${from}\0${password}`)}`, "235");
  await say(`MAIL FROM:<${from}>`, "250");
  await say(`RCPT TO:<${to}>`, "250");
  await say("DATA", "354");
  // Gmail adds the message's own number. One made up here would make it look forged.
  const edge = `chouchou-${crypto.randomUUID()}`;
  const part = (type: string, body: string) => [`--${edge}`, `Content-Type: text/${type}; charset=utf-8`, "Content-Transfer-Encoding: quoted-printable", "", quoted(body)];
  await say([
    `From: Chouchou <${from}>`, `To: <${to}>`, `Subject: ${subject}`, `Date: ${new Date().toUTCString().replace("GMT", "+0000")}`,
    "MIME-Version: 1.0", "Content-Type: multipart/alternative;", ` boundary="${edge}"`, "",
    ...part("plain", text), ...part("html", html), `--${edge}--`, ".",
  ].join("\r\n"), "250");
  // The email is accepted now, so a problem with the goodbye does not matter.
  await writer.write(new TextEncoder().encode("QUIT\r\n")).catch(() => {});
}

/** True once Gmail has taken the email. It never throws, so whatever comes after an email that failed still happens. */
export async function sendMail(env: CloudflareEnv, mail: Mail, open: () => Promise<Socket> = gmail): Promise<boolean> {
  const from = env.GMAIL_ADDRESS?.trim() ?? "";
  // Google shows the app password in four groups with spaces between them.
  const password = env.GMAIL_APP_PASSWORD?.replace(/\s/g, "") ?? "";
  if (!password || !ADDRESS.test(from) || !ADDRESS.test(mail.to)) return false;
  let socket: Socket | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const work = open().then((s) => talk((socket = s), from, password, mail));
    await Promise.race([work, new Promise((_, no) => { timer = setTimeout(() => no(new Error("Gmail took too long")), PATIENCE); })]);
    return true;
  } catch (error) {
    // Only the reason, never an address or the password.
    console.error("Email not sent:", error instanceof Error ? error.message : "unknown");
    return false;
  } finally {
    clearTimeout(timer);
    socket?.close().catch(() => {});
  }
}
