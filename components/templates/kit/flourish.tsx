import type { CSSProperties } from "react";

/* ─── Flourish: a fine calligraphic divider, one pen line on each side ───
 * The right half is drawn; the left half is its mirror ("swirl" is turned
 * by 180° instead, so the line runs through the middle as an S). */
const FLOURISH = {
  wings: {
    rail: 74,
    lines: [
      "M9 3.5 C7.5 1 3.5 2.5 4.5 6.5 C6 11 14 9 17.5 3 C22 -6 33 -10 43 -4.5 C51 0 55 6.5 61 5.5 C66.5 4.5 66 -2.5 61.5 -2 C58.5 -1.5 59 2 61.5 1.8",
      "M15 8.5 C23 -1.5 36 -3 52 6.5",
    ],
    fills: ["M17.5 3 C23 -7.5 36 -9.5 47 -1.5 C36 -6 25 -5 17.5 3Z", "M0 0 L2.2 3.5 L0 7 L-2.2 3.5Z"],
  },
  swirl: {
    rail: 46,
    lines: [
      "M0 0 C8 -9 21 -15 31 -9 C40 -3 35 9 24 9 C15 9 13 0 20 -1.5 C25 -2.5 27 3 23 4",
      "M-9 3 C3 1 10 -10 24 -8.5",
    ],
    fills: ["M0 0 C8 -9 21 -15 31 -9 C21 -12 10 -8 0 0Z"],
  },
  knot: {
    rail: 46,
    lines: [
      "M0 1 C9 11 33 13 33 5 C33 -2 12 -1 0 9",
      "M0 -8 C6 0 20 2 20 -4.5 C20 -10 7 -8 0 1",
      "M0 -8 C5 -12 4 -16 0 -20",
      "M0 9 C8 14 22 8 38 12",
    ],
    fills: ["M0 -28 C2.6 -25 2.6 -23.5 0 -21.5 C-2.6 -23.5 -2.6 -25 0 -28Z"],
  },
  tulip: {
    rail: 40,
    lines: ["M0 1 L0 9", "M0 9 C9 9 14 -4 24 -3 C33 -2 33 8 25.5 8 C20 8 20 1.5 25 2"],
    fills: [
      "M0.7 2 C7.5 2 10.5 -5 8.5 -15 C4 -12 1 -6 0.7 2Z",
      "M0 -19 C3.4 -16 4.6 -13.5 4.4 -11.6 C2.4 -9.4 1 -6.6 0 -3.6Z",
      "M3.5 7.5 C7 0 13 -5 21 -5 C15.5 -2.5 11 4.5 3.5 7.5Z",
    ],
  },
  rose: {
    rail: 44,
    lines: ["M8 2.5 C13 8 18 -4 28 -3 C37 -2 37 8.5 29 8.5 C23 8.5 23 2 28.5 2.5"],
    fills: ["M8.5 3 C11 -4 17 -8.5 25 -8.5 C19.5 -5 15.5 2.5 8.5 3Z"],
  },
} as const;

/** The rose itself, seen from above; drawn once, over the two halves. */
const BLOOM = [
  "M5.29 -15.28 A5.9 5.9 0 0 1 8.56 -5.22 A5.9 5.9 0 0 1 0 1 A5.9 5.9 0 0 1 -8.56 -5.22 A5.9 5.9 0 0 1 -5.29 -15.28 A5.9 5.9 0 0 1 5.29 -15.28Z",
  "M0 -13 A3.3 3.3 0 0 1 4.76 -9.55 A3.3 3.3 0 0 1 2.94 -3.95 A3.3 3.3 0 0 1 -2.94 -3.95 A3.3 3.3 0 0 1 -4.76 -9.55 A3.3 3.3 0 0 1 0 -13Z",
];
const BLOOM_HEART = "M-2 -7.6 C-2.2 -10.4 2.2 -10.6 2.2 -7.9 C2.2 -5.6 -0.8 -5.6 -0.6 -7.6";


/** Add to a design's <StaticCss>: the lines draw themselves on reveal. */
export const FLOURISH_CSS =
  ".fl-draw { stroke-dasharray: 1 1.2; transition: stroke-dashoffset 1.9s cubic-bezier(0.45, 0, 0.2, 1) var(--dd, 0ms); }" +
  "[data-reveal]:not([data-shown]) .fl-draw { stroke-dashoffset: 1.1; }" +
  ".fl-fill { transform-box: fill-box; transform-origin: center; transition: opacity 0.8s ease 1s, transform 0.9s cubic-bezier(0.3, 1.4, 0.5, 1) 1s; }" +
  "[data-reveal]:not([data-shown]) .fl-fill { opacity: 0; transform: scale(0.4); }" +
  "@media (prefers-reduced-motion: reduce) { .fl-draw, .fl-fill { transition: none !important; stroke-dashoffset: 0 !important; opacity: 1 !important; transform: none !important; } }";

export type FlourishKind = keyof typeof FLOURISH;

export function Flourish({ kind, color, className = "w-[76%] max-w-[300px]" }: { kind: FlourishKind; color: string; className?: string }) {
  const { rail, lines, fills } = FLOURISH[kind];
  const railY = kind === "swirl" ? 0 : 4;
  const dd = { ["--dd" as string]: "350ms" } as CSSProperties;
  const half = (
    <>
      {lines.map((d) => (
        <path key={d} d={d} pathLength={1} className="fl-draw" fill="none" stroke={color} strokeWidth={1.1} strokeLinecap="round" />
      ))}
      {fills.map((d) => (
        <path key={d} d={d} className="fl-fill" fill={color} />
      ))}
      <path d={`M${rail} ${railY} L128 ${railY}`} pathLength={1} className="fl-draw" style={dd} stroke={color} strokeWidth={0.8} />
      <circle cx={rail} cy={railY} r={1.7} className="fl-fill" fill={color} />
      <path d={`M126 ${railY} C130 ${railY - 3.4} 134 ${railY - 2.4} 138 ${railY} C134 ${railY + 2.4} 130 ${railY + 3.4} 126 ${railY}Z`} className="fl-fill" fill={color} />
    </>
  );
  return (
    <svg aria-hidden viewBox="-140 -30 280 46" className={`mx-auto block h-auto overflow-visible ${className}`}>
      {half}
      <g transform={kind === "swirl" ? "rotate(180)" : "scale(-1 1)"}>{half}</g>
      {kind === "rose" && (
        <>
          {BLOOM.map((d) => (
            <g key={d}>
              <path d={d} className="fl-fill" fill={color} fillOpacity={0.22} />
              <path d={d} pathLength={0.96} className="fl-draw" fill="none" stroke={color} strokeWidth={1.1} strokeLinejoin="round" />
            </g>
          ))}
          <path d={BLOOM_HEART} pathLength={1} className="fl-draw" fill="none" stroke={color} strokeWidth={1.1} strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}
