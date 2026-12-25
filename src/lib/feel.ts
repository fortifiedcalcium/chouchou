// Small reactions shared by the whole site: what the star feels, and the stars that fly out of a button.
import { STAR_24 } from "@/components/art";

export type Mood = "happy" | "calm" | "sleepy" | "wow" | "love" | "sad" | "wink";

/** True when the visitor asked their device for less motion. Faces may still change, but nothing may move. */
export const stayStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const listeners = new Set<(mood: Mood) => void>();

/** Calls back each time something happens that the star should react to. */
export function onFeel(listener: (mood: Mood) => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export const feel = (mood: Mood) => listeners.forEach((l) => l(mood));

const HEART = "M12 21S3 15 3 9A4.5 4.5 0 0 1 12 6.500A4.5 4.5 0 0 1 21 9C21 15 12 21 12 21Z";
const colors = ["var(--yellow)", "var(--pink)", "var(--green)"];

/** Stars and hearts fly out of a button. `big` is for finishing a whole sheet. */
export function celebrate(from: Element, big = false) {
  feel("love");
  if (stayStill()) return;
  const box = from.getBoundingClientRect();
  const layer = document.createElement("div");
  layer.className = "burst";
  layer.setAttribute("aria-hidden", "true");
  layer.style.left = `${box.left + box.width / 2}px`;
  layer.style.top = `${box.top + box.height / 2}px`;
  document.body.append(layer);

  const count = big ? 34 : 12;
  const flights = Array.from({ length: count }, (_, i) => {
    const size = 14 + Math.random() * (big ? 20 : 12);
    layer.insertAdjacentHTML("beforeend", `<svg viewBox="-2 -2 28 28" width="${size}" height="${size}"><path d="${i % 4 === 3 ? HEART : STAR_24}" fill="${colors[i % 3]}"/></svg>`);
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
    const far = (big ? 120 : 62) + Math.random() * (big ? 150 : 40);
    const x = Math.cos(angle) * far;
    const y = Math.sin(angle) * far * 0.8 - 24;
    const spin = (Math.random() - 0.5) * 320;
    const at = (dx: number, dy: number, scale: number, turn: number) => `translate(-50%, -50%) translate(${dx}px, ${dy}px) rotate(${turn}deg) scale(${scale})`;
    return layer.lastElementChild!.animate(
      [
        { transform: at(0, 0, 0.2, 0), opacity: 1, easing: "cubic-bezier(0.15, 0.8, 0.4, 1)" },
        { transform: at(x, y, 1, spin * 0.7), opacity: 1, offset: 0.5, easing: "ease-in" },
        { transform: at(x * 1.1, y + (big ? 110 : 46), 0.5, spin), opacity: 0 },
      ],
      { duration: (big ? 1300 : 800) + Math.random() * 300, fill: "forwards" },
    ).finished;
  });
  Promise.allSettled(flights).then(() => layer.remove());
}
