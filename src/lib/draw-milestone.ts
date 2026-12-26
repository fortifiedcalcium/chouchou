import { STAR_24 } from "@/components/art";
import { brush, C, picture, svgPicture } from "./draw-card";
import { PICTURE } from "./milestone-rules";

type Look = { title: string; line: string; star: SVGSVGElement; animal: SVGSVGElement; /** Empty without a fan card. */ nickname: string; role: string; pink: string; soft: string };

/** Draws a milestone as a picture for a post. It has no photos of members. */
export async function drawMilestone(canvas: HTMLCanvasElement, { title, line, star, animal, nickname, role, pink, soft }: Look) {
  const css = getComputedStyle(document.documentElement);
  const display = css.getPropertyValue("--display");
  const body = css.getPropertyValue("--body");
  const [logo, mascot, face] = await Promise.all([
    picture("/logo.svg"), svgPicture(star, "-24 -24 248 248"), svgPicture(animal, "-4 -4 56 56"),
    document.fonts.load(`400 90px ${display}`, title), document.fonts.load(`700 40px ${body}`, line + nickname + role),
  ]);
  const { width: W, height: H } = PICTURE;
  canvas.width = W;
  canvas.height = H;
  const { x, box, shape, write } = brush(canvas);

  x.fillStyle = pink;
  x.fillRect(0, 0, W, H);
  for (const [cx, cy, size, turn] of [[130, 190, 60, 10], [955, 215, 46, -12], [150, 720, 84, -8], [930, 650, 64, 14], [225, 925, 44, 0], [880, 905, 50, 20]]) shape(STAR_24, size, 24, cx, cy, soft, 0, turn);
  x.drawImage(logo, (W - 460) / 2, 80, 460, 460 * (191.8 / 607.2));
  write(title, W / 2, 336, 104, W - 180, 400, display);
  write(line, W / 2, 432, 46, W - 140, 700, body);
  x.drawImage(mascot, W / 2 - 280, 480, 560, 560);

  // Who did it, on a white label as wide as the words.
  const wide = (text: string, weight: number, size: number) => { x.font = `${weight} ${size}px ${body}`; return x.measureText(text).width; };
  const words = Math.min(620, Math.max(nickname ? wide(nickname, 700, 56) : 0, wide(role, 700, nickname ? 38 : 48)));
  const w = words + 270;
  const left = (W - w) / 2;
  box(left, 1080, w, 170, 85, C.white);
  x.drawImage(face, left + 40, 1095, 140, 140);
  const middle = left + 200 + words / 2;
  if (nickname) write(nickname, middle, 1137, 56, words, 700, body);
  write(role, middle, nickname ? 1199 : 1168, nickname ? 38 : 48, words, 700, body);
}
