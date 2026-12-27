// Shared by the upload page and the server.
export const SIZES = [1200, 480] as const;
export type Size = (typeof SIZES)[number];
export const MAX_BYTES: Record<Size, number> = { 1200: 2_000_000, 480: 500_000 };
/** Keeps a margin below the 10 GB that R2 stores for free. */
export const MAX_TOTAL = 8_000_000_000;

export const readable = (bytes: number) => (bytes < 1e6 ? `${Math.max(1, Math.round(bytes / 1e3))} KB` : bytes < 1e9 ? `${(bytes / 1e6).toFixed(1)} MB` : `${(bytes / 1e9).toFixed(1)} GB`);

export type PhotoRow = { slot: string; version: string; bytes: number; place: string; zoom: number };

/** Where a photo sits in its frame. x and y are percentages, as in CSS: 0 keeps the left or top edge, 100 the right or bottom one. */
export type Spot = { x: number; y: number; zoom: number };
/** Faces are near the top of tall photos, so a frame trims the bottom until the owner says otherwise. */
export const START: Spot = { x: 50, y: 0, zoom: 100 };
export const MAX_ZOOM = 300;

/** A spot from someone's browser, tidied, or null when it makes no sense. */
export function cleanSpot(from: unknown): Spot | null {
  const { x, y, zoom } = (from ?? {}) as Record<keyof Spot, unknown>;
  const within = (n: unknown, low: number, high: number): n is number => typeof n === "number" && n >= low && n <= high;
  if (!within(x, 0, 100) || !within(y, 0, 100) || !within(zoom, 100, MAX_ZOOM)) return null;
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, zoom: Math.round(zoom) };
}
export const spotOf = ({ place, zoom }: Pick<PhotoRow, "place" | "zoom">): Spot => {
  const [x, y] = place.split(" ").map(Number);
  return cleanSpot({ x, y, zoom }) ?? START;
};
/** Growing the photo from the same point it is lined up on keeps the spot the same in frames of every shape. */
export const spotStyle = ({ x, y, zoom }: Spot) => ({ objectPosition: `${x}% ${y}%`, transformOrigin: `${x}% ${y}%`, transform: zoom > 100 ? `scale(${zoom / 100})` : undefined });
/** A zoomed photo needs the large file to stay sharp. */
export const sizeFor = (spot: Spot, large?: boolean): Size => (large || spot.zoom > 140 ? 1200 : 480);

export const photoKey = (slot: string, version: string, size: Size) => `${slot}/${version}-${size}.webp`;

/** The address of a photo that stays the same when the photo changes. */
export const photoNow = (slot: string) => `/photos/${slot}/latest-1200.webp`;

/** Checks the file's own header, because names and types sent by a browser can be wrong. */
export function isWebp(bytes: Uint8Array) {
  const text = (at: number) => String.fromCharCode(...bytes.subarray(at, at + 4));
  if (bytes.length < 20 || text(0) !== "RIFF" || text(8) !== "WEBP") return false;
  const size = new DataView(bytes.buffer, bytes.byteOffset).getUint32(4, true) + 8;
  return size === bytes.length && ["VP8 ", "VP8L", "VP8X"].includes(text(12));
}
