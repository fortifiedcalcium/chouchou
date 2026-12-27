// How a sticker folds while it is peeled. Everything is measured in stickers: 0 to 1 is from one side to the other.
export type Point = readonly [number, number];
type Shape = "circle" | "square" | "egg" | "dome";

/** The way a sticker's lifted corner folds over: up and to the left. */
const IN = -Math.SQRT1_2;
/** How far from the middle each shape's lower right corner is. */
const REACH: Record<Shape, number> = { circle: 0.5, square: 0.58, egg: 0.5, dome: 0.56 };
/** How far the corner of a waiting sticker is folded over. */
export const REST = 0.34;
/** Folded over this far, a sticker lets go. */
export const LOOSE = 0.85;

export const cornerOf = (shape: Shape): Point => [0.5 - IN * REACH[shape], 0.5 - IN * REACH[shape]];
/** The lifted corner, folded over by `far`. */
export const folded = ([x, y]: Point, far: number): Point => [x + IN * far, y + IN * far];
/** The edge a sticker is pulled from when the finger moves by `pull`: the corner, or for the other ways the edge behind the finger. */
export function grab(shape: Shape, [x, y]: Point): { from: Point; start: Point } {
  const corner = cornerOf(shape);
  if (x + y <= 0) return { from: corner, start: folded(corner, REST) };
  const far = Math.hypot(x, y);
  const edge: Point = [0.5 - (x / far) / 2, 0.5 - (y / far) / 2];
  return { from: edge, start: edge };
}

const n = (x: number) => Number(x.toFixed(2)) + 0; // No "-0", which the server and the browser could write differently.

/** Styles for a sticker whose edge `from` is pulled to `to`: the part still flat, and the part folded over, seen from the back. */
export function fold(from: Point, to: Point) {
  const [vx, vy] = [to[0] - from[0], to[1] - from[1]];
  const far = Math.hypot(vx, vy);
  if (far < 0.02 || vx * (0.5 - from[0]) + vy * (0.5 - from[1]) <= 0) return { flat: "none", flap: { clipPath: "polygon(0 0)", transform: "none", backgroundImage: "none" } };
  const [nx, ny] = [vx / far, vy / far];
  // The fold lies halfway, at a right angle to the pull. Four corners far away on one side of it make the cut.
  const [mx, my] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  const side = (sign: number) => `polygon(${([[4, 0], [-4, 0], [-4, 4 * sign], [4, 4 * sign]] as const).map(([along, away]) => `${n((mx - ny * along + nx * away) * 100)}% ${n((my + nx * along + ny * away) * 100)}%`).join(", ")})`;
  // Mirrored in the fold.
  const shift = 2 * (mx * nx + my * ny);
  const transform = `translate(${n(shift * nx * 100)}%, ${n(shift * ny * 100)}%) matrix(${[1 - 2 * nx * nx, -2 * nx * ny, -2 * nx * ny, 1 - 2 * ny * ny].map((x) => Number(x.toFixed(4)) + 0).join(", ")}, 0, 0)`;
  // The back rolls over like paper: dark in the fold, a bright line where it turns to the light, then softer, and lighter again at the loose edge.
  const long = Math.abs(nx) + Math.abs(ny);
  const at = (away: number) => `${n(50 + (((0.5 - mx) * nx + (0.5 - my) * ny + away) / long) * 100)}%`;
  const backgroundImage = `linear-gradient(${n((Math.atan2(-nx, ny) * 180) / Math.PI)}deg, var(--peel-fold) ${at(0)}, var(--peel-back) ${at(far * 0.07)}, var(--peel-shine) ${at(far * 0.15)}, var(--peel-shine) ${at(far * 0.19)}, var(--peel-back) ${at(far * 0.3)}, var(--peel-shade) ${at(far * 0.4)}, var(--peel-back) ${at(far * 0.5)})`;
  return { flat: side(1), flap: { clipPath: side(-1), transform, backgroundImage } };
}
