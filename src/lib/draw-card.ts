import { encode } from "uqr";
import { SCALLOP_200, STAR_24 } from "@/components/art";

export const CARD = { width: 1080, height: 1680 };
export const C = { green: "#00a14b", ink: "#00401e", yellow: "#fff200", white: "#ffffff" };

type Look = {
  nickname: string; animal: SVGSVGElement; groups: { name: string; color: string }[];
  /** The badge of contributors. */ badge?: null | { word: string; fill: string; edge: string };
  ring: string; tint: string; /** Empty when not picked. */ says: string; favorite: string;
  words: { fan: string; stickers: string; scan: string; more: (n: number) => string }; link: string;
};

export const picture = (src: string) => new Promise<HTMLImageElement>((done, fail) => {
  const image = new Image();
  image.onload = () => done(image);
  image.onerror = fail;
  image.src = src;
});

/** A drawing as it is on the page, as a picture of its own: open eyes, and real colors in place of CSS variables, always the light ones. */
export function svgPicture(from: SVGSVGElement, viewBox: string) {
  const svg = from.cloneNode(true) as SVGSVGElement;
  svg.querySelectorAll(".eyes-open, .eyes-asleep").forEach((e) => e.remove());
  svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  svg.setAttribute("viewBox", viewBox);
  svg.setAttribute("width", "560");
  svg.setAttribute("height", "560");
  return picture(`data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(svg).replaceAll("var(--bunny)", "#ffddea").replaceAll("var(--mascot-edge)", C.ink))}`);
}

/** The tools every picture is drawn with. */
export function brush(canvas: HTMLCanvasElement) {
  const x = canvas.getContext("2d")!;
  const box = (left: number, top: number, w: number, h: number, r: number, color: string) => { x.fillStyle = color; x.beginPath(); x.roundRect(left, top, w, h, r); x.fill(); };
  const shape = (d: string, size: number, of: number, cx: number, cy: number, color: string, edge = 0, turn = 0) => {
    x.save();
    x.translate(cx, cy);
    x.rotate((turn * Math.PI) / 180);
    x.scale(size / of, size / of);
    x.translate(-of / 2, -of / 2);
    const path = new Path2D(d);
    x.fillStyle = x.strokeStyle = color;
    x.lineJoin = "round";
    x.fill(path);
    if (edge) { x.lineWidth = edge; x.stroke(path); }
    x.restore();
  };
  /** Writes in the middle, smaller if it would not fit. */
  const write = (text: string, cx: number, y: number, size: number, max: number, weight: number, family: string, color = C.ink) => {
    x.fillStyle = color;
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.font = `${weight} ${size}px ${family}`;
    const fit = Math.min(1, max / x.measureText(text).width);
    if (fit < 1) x.font = `${weight} ${size * fit}px ${family}`;
    x.fillText(text, cx, y);
  };
  return { x, box, shape, write };
}

/** Draws the fan card: the size of a photocard, with a QR code that holds only the link. */
export async function drawCard(canvas: HTMLCanvasElement, { nickname, animal, groups, badge, ring, tint, says, favorite, words, link }: Look) {
  const css = getComputedStyle(document.documentElement);
  const display = css.getPropertyValue("--display");
  const body = css.getPropertyValue("--body");
  const [logo, face] = await Promise.all([
    picture("/logo.svg"), svgPicture(animal, "-4 -4 56 56"),
    document.fonts.load(`400 90px ${display}`, nickname), document.fonts.load(`700 40px ${body}`, Object.values(words).join("") + (badge ? badge.word : "") + says + favorite + groups.map((g) => g.name).join("")),
  ]);

  const { width: W, height: H } = CARD;
  canvas.width = W;
  canvas.height = H;
  const { x, box, shape, write } = brush(canvas);

  box(0, 0, W, H, 96, ring);
  box(30, 30, W - 60, H - 60, 72, C.white);
  box(44, 44, W - 88, H - 88, 60, tint);
  x.globalAlpha = 0.45;
  for (const [cx, cy, size, turn] of [[130, 420, 64, 10], [940, 380, 44, -12], [180, 760, 40, -8], [915, 720, 72, 14], [115, 1010, 50, 0], [965, 985, 38, 20]]) shape(STAR_24, size, 24, cx, cy, ring, 0, turn);
  x.globalAlpha = 1;

  x.drawImage(logo, (W - 620) / 2, 92, 620, 620 * (191.8 / 607.2));

  // Without group labels, the animal and the name move down into their place.
  const drop = groups.length || favorite ? 0 : 44;
  const animalAt = (says ? 536 : 560) + drop;
  shape(SCALLOP_200, 400, 200, W / 2, animalAt, ring, 34, -3);
  shape(SCALLOP_200, 400, 200, W / 2, animalAt, C.white, 9, -3);
  shape(SCALLOP_200, 400, 200, W / 2, animalAt, C.yellow, 0, -3);
  x.drawImage(face, W / 2 - 170, animalAt - 170, 340, 340);

  if (badge) {
    const y = animalAt + 184;
    x.font = `700 38px ${body}`;
    const w = x.measureText(badge.word).width + 118;
    box((W - w) / 2 - 5, y - 37, w + 10, 74, 37, badge.edge);
    box((W - w) / 2, y - 32, w, 64, 32, badge.fill);
    shape(SCALLOP_200, 50, 200, (W - w) / 2 + 42, y, badge.edge, 20);
    shape(SCALLOP_200, 50, 200, (W - w) / 2 + 42, y, badge.fill);
    shape(STAR_24, 28, 24, (W - w) / 2 + 42, y, C.white);
    write(badge.word, W / 2 + 26, y + 2, 38, w, 700, body);
  }

  write(nickname, W / 2, (says ? 822 : 872) + drop, says ? 96 : 104, W - 200, 400, display);
  if (says) write(says, W / 2, 916 + drop, 46, W - 200, 700, body);
  write(`${words.fan} · ${words.stickers}`, W / 2, (says ? 976 : 968) + drop, says ? 34 : 40, W - 200, 700, body);

  // The favorite and the groups, in one or two rows of labels.
  const most = favorite ? 3 : 4;
  const shown = groups.slice(0, groups.length > most ? most - 1 : most);
  const labels = [...(favorite ? [{ name: favorite, color: C.yellow }] : []), ...shown, ...(groups.length > shown.length ? [{ name: words.more(groups.length - shown.length), color: C.white }] : [])];
  x.font = `700 36px ${body}`;
  const rows: { name: string; color: string; w: number }[][] = [[]];
  for (const label of labels) {
    const w = x.measureText(label.name).width + 64;
    const row = rows[rows.length - 1];
    if (row.length && row.reduce((sum, l) => sum + l.w + 20, w) > W - 180) rows.push([{ ...label, w }]);
    else row.push({ ...label, w });
  }
  rows.forEach((row, i) => {
    let left = (W - row.reduce((sum, l) => sum + l.w + 20, -20)) / 2;
    const top = (rows.length > 1 ? (says ? 1026 : 1020) : 1056) + i * 84;
    for (const { name, color, w } of row) {
      box(left, top, w, 68, 34, color);
      write(name, left + w / 2, top + 36, 36, w, 700, body);
      left += w + 20;
    }
  });

  // The code sits on plain white with a wide margin, so cameras find it. The words fill the space beside it.
  const panel = { left: 100, top: 1210, w: W - 200, h: 370 };
  box(panel.left, panel.top, panel.w, panel.h, 56, C.white);
  const { data, size } = encode(link, { ecc: "M", border: 0 });
  const dot = Math.floor(panel.h / (size + 8)); // Four empty dots on each side is the least a code needs.
  const edge = (panel.h - dot * size) / 2;
  x.fillStyle = C.ink;
  data.forEach((line, r) => line.forEach((on, c) => { if (on) x.fillRect(panel.left + edge + c * dot, panel.top + edge + r * dot, dot, dot); }));
  const start = panel.left + edge * 2 + dot * size;
  const room = panel.left + panel.w - 40 - start;
  const middle = start + room / 2;
  // The largest letters that fit on two lines.
  let letters = 78;
  let lines = wrap(x, words.scan, `700 ${letters}px ${body}`, room);
  while (letters > 46 && (lines.length > 2 || lines.some((line) => x.measureText(line).width > room))) {
    letters -= 2;
    lines = wrap(x, words.scan, `700 ${letters}px ${body}`, room);
  }
  const step = letters * 1.1;
  const top = panel.top + (panel.h - (60 + 16 + lines.length * step + 16 + 40)) / 2;
  shape(STAR_24, 60, 24, middle, top + 30, C.yellow, 1.6);
  lines.forEach((line, i) => write(line, middle, top + 76 + (i + 0.5) * step, letters, room, 700, body));
  write(new URL(link).host, middle, top + 76 + lines.length * step + 36, 40, room, 700, body, C.green);
}

/** Breaks between words, or anywhere in Japanese, which has no spaces. */
function wrap(x: CanvasRenderingContext2D, text: string, font: string, max: number) {
  x.font = font;
  const spaced = text.includes(" ");
  const lines: string[] = [];
  for (const part of spaced ? text.split(" ") : text) {
    const longer = lines.length ? lines[lines.length - 1] + (spaced ? " " : "") + part : part;
    if (lines.length && (x.measureText(longer).width <= max || /^[!?。、]$/.test(part))) lines[lines.length - 1] = longer;
    else lines.push(part);
  }
  return lines;
}
