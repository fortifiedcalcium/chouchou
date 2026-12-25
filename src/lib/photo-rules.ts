// Shared by the upload page and the server.
export const SIZES = [1200, 480] as const;
export type Size = (typeof SIZES)[number];
export const MAX_BYTES: Record<Size, number> = { 1200: 2_000_000, 480: 500_000 };
/** Keeps a margin below the 10 GB that R2 stores for free. */
export const MAX_TOTAL = 8_000_000_000;

export const readable = (bytes: number) => (bytes < 1e6 ? `${Math.max(1, Math.round(bytes / 1e3))} KB` : bytes < 1e9 ? `${(bytes / 1e6).toFixed(1)} MB` : `${(bytes / 1e9).toFixed(1)} GB`);

export type PhotoRow = { slot: string; version: string; bytes: number };

export const photoKey = (slot: string, version: string, size: Size) => `${slot}/${version}-${size}.webp`;

/** Checks the file's own header, because names and types sent by a browser can be wrong. */
export function isWebp(bytes: Uint8Array) {
  const text = (at: number) => String.fromCharCode(...bytes.subarray(at, at + 4));
  if (bytes.length < 20 || text(0) !== "RIFF" || text(8) !== "WEBP") return false;
  const size = new DataView(bytes.buffer, bytes.byteOffset).getUint32(4, true) + 8;
  return size === bytes.length && ["VP8 ", "VP8L", "VP8X"].includes(text(12));
}
