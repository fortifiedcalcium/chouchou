// Runs on the server, only for the owner's upload page. It gets a picture from a link the owner pasted.
// The address is typed by a person, so it may only lead to a public https site, at every step of the way.

const MAX_PICTURE = 15_000_000;
const MAX_STEPS = 4;

export class PictureError extends Error {}

/** The address, if it is one we may visit. */
export function publicAddress(text: string, from?: URL): URL {
  let url: URL;
  try {
    url = new URL(text, from);
  } catch {
    throw new PictureError("That is not a link. It should start with https://");
  }
  if (url.protocol !== "https:") throw new PictureError("The link must start with https://");
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  const isNumber = host.startsWith("[") || /^[\d.]+$/.test(host);
  const isLocal = !host.includes(".") || /\.(localhost|local|internal|intranet|lan|home|corp|test|arpa|onion)$/.test(host);
  if (isNumber || isLocal || url.port || url.username || url.password) throw new PictureError("That link does not lead to a public website.");
  return url;
}

/** Reads the kind of picture from its first bytes, because the type a site gives can be wrong. */
export function pictureType(bytes: Uint8Array): string | null {
  const text = (at: number, length: number) => String.fromCharCode(...bytes.subarray(at, at + length));
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (text(0, 8) === "\x89PNG\r\n\x1a\n") return "image/png";
  if (text(0, 4) === "RIFF" && text(8, 4) === "WEBP") return "image/webp";
  if (text(0, 4) === "GIF8") return "image/gif";
  if (text(4, 4) === "ftyp" && /^avi[fs]$/.test(text(8, 4))) return "image/avif";
  return null;
}

async function readUpTo(response: Response, limit: number) {
  const tooLarge = () => new PictureError("That picture is larger than 15 MB. Please use a smaller one.");
  if (Number(response.headers.get("content-length") ?? 0) > limit) {
    await response.body?.cancel();
    throw tooLarge();
  }
  const parts: Uint8Array[] = [];
  let size = 0;
  const reader = response.body?.getReader();
  while (reader) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > limit) {
      await reader.cancel();
      throw tooLarge();
    }
    parts.push(value);
  }
  const all = new Uint8Array(size);
  let at = 0;
  for (const part of parts) { all.set(part, at); at += part.length; }
  return all;
}

export async function fetchPicture(link: string): Promise<{ data: Uint8Array<ArrayBuffer>; type: string }> {
  const blocked = "That site would not share the picture. Save it to your device and choose the file instead.";
  let url = publicAddress(link);
  const signal = AbortSignal.timeout(12_000);
  try {
    for (let step = 0; step <= MAX_STEPS; step++) {
      // Each redirect is checked before it is followed.
      const response = await fetch(url, { redirect: "manual", signal, headers: { Accept: "image/avif,image/webp,image/png,image/jpeg,image/gif" } });
      const next = response.status >= 300 && response.status < 400 ? response.headers.get("location") : null;
      if (next) {
        await response.body?.cancel();
        url = publicAddress(next, url);
        continue;
      }
      if (!response.ok) {
        await response.body?.cancel();
        throw new PictureError(response.status === 404 ? "There is no picture at that link." : blocked);
      }
      if (/^text\/html/i.test(response.headers.get("content-type") ?? "")) {
        await response.body?.cancel();
        throw new PictureError("That link opens a web page, not a picture. Right-click the picture, choose “Copy image address”, and paste that.");
      }
      const data = await readUpTo(response, MAX_PICTURE);
      const type = pictureType(data);
      if (!type) throw new PictureError("That link is not a JPG, PNG, WebP, GIF or AVIF picture.");
      return { data, type };
    }
    throw new PictureError("That link keeps sending us somewhere else. Try another one.");
  } catch (error) {
    if (error instanceof PictureError) throw error;
    throw new PictureError(signal.aborted ? "That site took too long to answer. Please try again." : blocked);
  }
}
