"use client";

import { STAR_24 } from "./art";
import { useWords } from "./lang";

const FLAKE = "M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5M3.6 10.4l3.2-.9-.9-3.3M20.4 13.6l-3.2.9.9 3.3M20.4 10.4l-3.2-.9.9-3.3M3.6 13.6l3.2.9-.9 3.3";
// Where each piece falls: [from the left in %, size, seconds from top to bottom].
const PIECES = [[4, 22, 17], [11, 14, 23], [19, 18, 19], [27, 12, 26], [35, 20, 21], [43, 14, 18], [51, 18, 25], [59, 12, 20], [67, 22, 24], [74, 14, 17], [81, 18, 22], [88, 12, 19], [95, 20, 26]];
// New Year has more. A phone shows about half of these, because it is narrow.
const CONFETTI = [[1, 18, 21], [7, 22, 25], [14, 16, 16], [16, 22, 22], [23, 20, 18], [30, 24, 24], [33, 16, 20], [39, 22, 17], [47, 18, 23], [55, 24, 19], [57, 16, 26], [63, 22, 16], [71, 20, 21], [77, 24, 25], [84, 16, 18], [86, 22, 23], [92, 20, 17], [98, 18, 20], [9, 20, 19], [25, 18, 27], [41, 20, 22], [53, 22, 24], [69, 18, 17], [79, 20, 20], [90, 24, 26]];
// Light colors only: the pieces also pass behind words.
const PAPER = ["var(--pink)", "var(--yellow)", "var(--ring-purple)", "var(--ring-blue)"];
const COLORS = ["var(--pink)", "var(--yellow)", "var(--green)", "var(--ring-blue)"];
// One piece of the string repeats along the top. Its curve goes down to 20 in the middle.
const HANGS = [[20, 9], [60, 17], [100, 17], [140, 9]];

/** The string along the top of the site and what falls behind the page. Hidden outside the holidays. */
export function Season() {
  return (
    <>
      <div className="falling" aria-hidden="true">
        {[...PIECES, ...CONFETTI].map(([left, size, time], i) => (
          <svg key={left} className={i < PIECES.length ? undefined : "for-new-year"} viewBox="0 0 24 24" width={size} height={size} style={{ left: `${left}%`, top: `${(i * 37) % 97}%`, animationDuration: `${time}s`, animationDelay: `${-((i * 7) % time)}s` }}>
            {i < PIECES.length && <path className="for-christmas" d={FLAKE} />}
            {i % 3 ? <rect className="for-new-year" x="7" y="3" width="10" height="18" rx="3" fill={PAPER[i % 4]} /> : <path className="for-new-year" d={STAR_24} fill={PAPER[i % 4]} />}
          </svg>
        ))}
      </div>
      <svg className="garland" height="40" aria-hidden="true">
        <pattern id="lights" width="160" height="40" patternUnits="userSpaceOnUse">
          <path className="wire" d="M0 0Q80 36 160 0" />
          {HANGS.map(([x, y], i) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <path className={i % 2 ? "light" : "light is-late"} d="M0 2C6 6 6 16 0 19C-6 16-6 6 0 2Z" fill={COLORS[i]} />
              <rect className="cap" x="-3.5" y="-2" width="7" height="6" rx="2" />
            </g>
          ))}
        </pattern>
        <pattern id="flags" width="160" height="40" patternUnits="userSpaceOnUse">
          {HANGS.map(([x, y], i) => <path key={x} transform={`translate(${x} ${y - 2}) rotate(${[20, 7, -7, -20][i]})`} d="M-15 0H15L0 21Z" fill={COLORS[i]} stroke={COLORS[i]} strokeWidth="3" strokeLinejoin="round" />)}
          <path className="wire" d="M0 0Q80 36 160 0" />
        </pattern>
        <rect className="for-christmas" width="100%" height="40" fill="url(#lights)" />
        <rect className="for-new-year" width="100%" height="40" fill="url(#flags)" />
      </svg>
    </>
  );
}

/** The wish on Home. */
export function Wish() {
  const t = useWords();
  return <p className="wish"><span className="for-christmas">{t.christmas}</span><span className="for-new-year">{t.newYear}</span></p>;
}
