// Sends one email through the owner's Gmail account for Chouchou, with an app password. Both are secrets: the repo is public.
export type Socket = { readable: ReadableStream<Uint8Array>; writable: WritableStream<Uint8Array>; close(): Promise<void> };
type Mail = { to: string; subject: string; text: string };

const ADDRESS = /^[^\s<>"(),:;@\\]+@[^\s<>"(),:;@\\]+$/;
const PATIENCE = 10_000;
const base64 = (text: string) => btoa(String.fromCharCode(...new TextEncoder().encode(text)));

export const mailIsOn = (env: CloudflareEnv) => Boolean(env.GMAIL_ADDRESS && env.GMAIL_APP_PASSWORD);

async function gmail(): Promise<Socket> {
  // Only the Cloudflare runtime has this module, so the build must leave it alone.
  const { connect } = await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ "cloudflare:sockets");
  return connect({ hostname: "smtp.gmail.com", port: 465 }, { secureTransport: "on", allowHalfOpen: false });
}

/** Talks to Gmail one line at a time: each step waits for the answer it should get. */
async function talk(socket: Socket, from: string, password: string, { to, subject, text }: Mail) {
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
  await say("EHLO chouchou", "250");
  await say(`AUTH PLAIN ${base64(`\0${from}\0${password}`)}`, "235");
  await say(`MAIL FROM:<${from}>`, "250");
  await say(`RCPT TO:<${to}>`, "250");
  await say("DATA", "354");
  const head = [
    `From: Chouchou <${from}>`, `To: <${to}>`, `Subject: ${subject}`, `Date: ${new Date().toUTCString().replace("GMT", "+0000")}`,
    `Message-ID: <${crypto.randomUUID()}@${from.split("@")[1]}>`, "MIME-Version: 1.0", "Content-Type: text/plain; charset=utf-8", "Content-Transfer-Encoding: base64",
  ];
  await say([...head, "", ...base64(text.replace(/\n/g, "\r\n")).match(/.{1,76}/g)!, "."].join("\r\n"), "250");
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
