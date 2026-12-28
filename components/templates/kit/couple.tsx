"use client";

/**
 * The two portraits, one layout per design (Polaroid keeps its taped prints
 * and Oyu its two leaning columns):
 *   Overlap   Aurora    corner over corner, the names in the free corners
 *   Split     Noir      one full-width picture in two halves, names on it
 *   Bleed     Rosa      large photos off either edge, the name beside each
 *   Inset     Riviera   one big, the other small in its corner; a tap swaps
 *   Stamps    Lettre    two postage stamps
 *   Diagonal  Amour     one frame cut by a slanting line
 *   Ticket    Voyage    travel cards, photo and name side by side
 * With only one person every design shows a single centred portrait.
 */
import { useState, type CSSProperties } from "react";
import { rv } from "../motion";
import type { CouplePerson } from "./data";
import { fitFont } from "./fit";

export type CoupleLook = {
  /** Style of the names; `size` is the largest size and `em` the font's letter width (kit/fit). */
  name: CSSProperties;
  size: string;
  em: number;
  link: CSSProperties;
  /** Shown where a photo is missing. */
  empty: string;
};
type Props = { people: CouplePerson[]; look: CoupleLook };

const EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";

function Photo({ p, look, className = "", style }: { p: CouplePerson; look: CoupleLook; className?: string; style?: CSSProperties }) {
  return p.photo ? (
    <img src={p.photo} alt={p.name} loading="lazy" className={`block h-full w-full object-cover ${className}`} style={style} />
  ) : (
    <div className={`h-full w-full ${className}`} style={{ background: look.empty, ...style }} />
  );
}

/** Name and Instagram; `pad`/`cols` say how much room the name has (see fitFont). */
function Caption({ p, look, pad, cols = 2, className = "" }: { p: CouplePerson; look: CoupleLook; pad: number; cols?: number; className?: string }) {
  return (
    <figcaption className={className}>
      <p style={{ lineHeight: 1.2, ...look.name, fontSize: fitFont(p.name, look.size, look.em, pad, cols) }}>{p.name}</p>
      {p.link && (
        <a href={p.link} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block max-w-full" style={look.link}>
          {p.handle}
        </a>
      )}
    </figcaption>
  );
}

function Solo({ people, look }: Props) {
  if (!people[0]) return null;
  return (
    <figure {...rv("float")} className="mx-auto w-[66%] max-w-[270px] text-center">
      <div className="aspect-[3/4] overflow-hidden rounded-[20px]">
        <Photo p={people[0]} look={look} />
      </div>
      <Caption p={people[0]} look={look} pad={150} cols={1} className="mt-4" />
    </figure>
  );
}

export function Overlap({ people, look }: Props) {
  const [a, b] = people;
  if (!b) return <Solo people={people} look={look} />;
  return (
    <div className="relative mx-auto aspect-[100/114] w-full max-w-[380px]">
      <figure {...rv("tilt-left")} className="absolute left-0 top-0 w-[58%]">
        <div className="aspect-[3/4] overflow-hidden rounded-[26px]">
          <Photo p={a} look={look} />
        </div>
      </figure>
      <figure {...rv("tilt-right", 160)} className="absolute bottom-0 right-0 w-[58%]">
        <div className="aspect-[3/4] overflow-hidden rounded-[26px]" style={{ boxShadow: "0 0 0 6px #fff" }}>
          <Photo p={b} look={look} />
        </div>
      </figure>
      <Caption p={a} look={look} pad={84} className="absolute bottom-[71%] right-0 w-[40%] text-center" />
      <Caption p={b} look={look} pad={84} className="absolute left-0 top-[71%] w-[40%] text-center" />
    </div>
  );
}

/** Runs edge to edge: put it outside the section's side padding. */
export function Split({ people, look, line }: Props & { line: string }) {
  if (people.length < 2) return <Solo people={people} look={look} />;
  return (
    <div className="mx-auto grid max-w-[560px] grid-cols-2">
      {people.map((p, i) => (
        <figure key={i} {...rv(i ? "right" : "left")} className="relative aspect-[1/2] overflow-hidden text-center" style={i ? { borderLeft: `1px solid ${line}` } : undefined}>
          <Photo p={p} look={look} />
          <span aria-hidden className="absolute inset-x-0 bottom-0 h-2/5" style={{ background: "linear-gradient(180deg, transparent, rgba(8,8,9,0.82))" }} />
          <Caption p={p} look={look} pad={48} className="absolute inset-x-0 bottom-0 px-3 pb-6" />
        </figure>
      ))}
    </div>
  );
}

/** Runs edge to edge: put it outside the section's side padding. */
export function Bleed({ people, look }: Props) {
  if (people.length < 2) return <Solo people={people} look={look} />;
  return (
    <div className="mx-auto max-w-[520px] space-y-5 overflow-hidden">
      {people.map((p, i) => (
        <figure key={i} {...rv(i ? "right" : "left")} className={`flex items-center ${i ? "flex-row-reverse" : ""}`}>
          <div className={`aspect-[4/5] w-[62%] shrink-0 overflow-hidden ${i ? "rounded-l-[28px]" : "rounded-r-[28px]"}`}>
            <Photo p={p} look={look} />
          </div>
          <Caption p={p} look={look} pad={64} cols={2.4} className="min-w-0 flex-1 px-2 text-center" />
        </figure>
      ))}
    </div>
  );
}

export function Inset({ people, look, active }: Props & { active: string }) {
  const [big, setBig] = useState(0);
  if (people.length < 2) return <Solo people={people} look={look} />;
  return (
    <div {...rv("float")} className="mx-auto max-w-[400px]">
      <button type="button" onClick={() => setBig(1 - big)} aria-label={people[1 - big].name} className="relative block aspect-[4/5] w-full overflow-hidden rounded-[26px]">
        {people.map((p, i) => {
          const on = i === big;
          return (
            <span
              key={i}
              className="absolute block overflow-hidden"
              style={{
                left: on ? "0%" : "65%",
                top: on ? "0%" : "65%",
                width: on ? "100%" : "31%",
                height: on ? "100%" : "31%",
                zIndex: on ? 0 : 1,
                borderRadius: on ? 26 : 16,
                boxShadow: on ? "none" : "0 0 0 3px #fff, 0 12px 24px -8px rgba(18,50,62,0.5)",
                transition: `left 0.7s ${EASE}, top 0.7s ${EASE}, width 0.7s ${EASE}, height 0.7s ${EASE}, border-radius 0.7s ease`,
              }}
            >
              <Photo p={p} look={look} />
            </span>
          );
        })}
      </button>
      <div className="mt-5 grid grid-cols-2 gap-4 text-center">
        {people.map((p, i) => (
          <figure key={i} className="pt-3" style={{ borderTop: `2px solid ${i === big ? active : "transparent"}`, opacity: i === big ? 1 : 0.65, transition: "opacity 0.4s ease, border-color 0.4s ease" }}>
            <button type="button" onClick={() => setBig(i)} aria-pressed={i === big} className="block w-full">
              <span style={{ lineHeight: 1.2, ...look.name, fontSize: fitFont(p.name, look.size, look.em, 64, 2) }}>{p.name}</span>
            </button>
            {p.link && (
              <a href={p.link} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block max-w-full" style={look.link}>
                {p.handle}
              </a>
            )}
          </figure>
        ))}
      </div>
    </div>
  );
}

/** Perforated edge: a solid core and four strips with half-circle bites. */
const STAMP_MASK = [
  "linear-gradient(#000 0 0) 6px 6px / calc(100% - 12px) calc(100% - 12px) no-repeat",
  "radial-gradient(circle 4px at 50% 0, transparent 97%, #000) left top / 12px 6px round no-repeat",
  "radial-gradient(circle 4px at 50% 100%, transparent 97%, #000) left bottom / 12px 6px round no-repeat",
  "radial-gradient(circle 4px at 0 50%, transparent 97%, #000) left top / 6px 12px no-repeat round",
  "radial-gradient(circle 4px at 100% 50%, transparent 97%, #000) right top / 6px 12px no-repeat round",
].join(", ");

export function Stamps({ people, look }: Props) {
  return (
    <div className={`mx-auto grid gap-4 ${people.length > 1 ? "max-w-[400px] grid-cols-2" : "max-w-[230px]"}`}>
      {people.map((p, i) => (
        <figure key={i} {...rv(i ? "tilt-right" : "tilt-left", i * 140)} className="text-center">
          <div style={{ rotate: i ? "2.5deg" : "-2.5deg", filter: "drop-shadow(0 12px 14px rgba(31,45,77,0.28))" }}>
            <div className="aspect-[4/5] bg-white p-[13px]" style={{ WebkitMask: STAMP_MASK, mask: STAMP_MASK }}>
              <Photo p={p} look={look} />
            </div>
          </div>
          <Caption p={p} look={look} pad={64} cols={people.length} className="mt-6" />
        </figure>
      ))}
    </div>
  );
}

export function Diagonal({ people, look }: Props) {
  const [a, b] = people;
  if (!b) return <Solo people={people} look={look} />;
  return (
    <div className="mx-auto max-w-[400px]">
      <div {...rv("float")} className="relative aspect-[4/5] overflow-hidden rounded-[28px]">
        <div className="absolute inset-y-0 left-0 w-[62%]">
          <Photo p={a} look={look} style={{ clipPath: "polygon(0 0, 99% 0, 60.3% 100%, 0 100%)" }} />
        </div>
        <div className="absolute inset-y-0 right-0 w-[62%]">
          <Photo p={b} look={look} style={{ clipPath: "polygon(39.7% 0, 100% 0, 100% 100%, 1% 100%)" }} />
        </div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-4 px-1">
        <Caption p={a} look={look} pad={72} className="text-left" />
        <Caption p={b} look={look} pad={72} className="text-right" />
      </div>
    </div>
  );
}

export function Ticket({ people, look, line, shadow }: Props & { line: string; shadow: string }) {
  return (
    <div className="mx-auto max-w-[400px] space-y-4 px-5">
      {people.map((p, i) => (
        <figure key={i} {...rv(i ? "right" : "left")} className="flex overflow-hidden rounded-[20px] bg-white" style={{ boxShadow: shadow }}>
          <div className="aspect-[4/5] w-[44%] shrink-0">
            <Photo p={p} look={look} />
          </div>
          <div className="flex min-w-0 flex-1 items-center justify-center px-3" style={{ borderLeft: `2px dashed ${line}` }}>
            <Caption p={p} look={look} pad={90} className="min-w-0 text-center" />
          </div>
        </figure>
      ))}
    </div>
  );
}
