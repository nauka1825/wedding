"use client";

/**
 * Photo galleries, one layout per design so that no two templates show the
 * album the same way (Amour keeps its own slider and Oyu its own grid):
 *   Viewer    Aurora     one big photo, small ones below to choose from
 *   Coverflow Noir       the middle photo in front, its neighbours turned away
 *   Rope      Polaroid   prints pegged to a string
 *   Deck      Rosa       a pile of photos, leafed through one by one
 *   Slats     Riviera    narrow strips, the chosen one opens wide
 *   Zigzag    Lettre     large photos stepping left and right, numbered
 *   Drift     Voyage     two rows slowly passing in opposite directions
 *   Bento     Inju       one tall photo, two small beside it, one wide below
 *   Glide     Kobelek    edge to edge, swiped sideways, the next photo covers the last
 *   Stagger   Qyzgaldaq  two columns, the right one hanging lower
 * Every photo opens the lightbox through `onOpen`.
 */
import { useRef, useState, type CSSProperties, type TouchEvent } from "react";
import { pad2 } from "./data";
import { rv } from "../motion";

type Props = { photos: string[]; onOpen: (i: number) => void };

const img = "block h-full w-full object-cover";
const EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";

/** Current photo, going round at the ends, with a horizontal swipe. */
function useTurn(n: number) {
  const [at, setAt] = useState(0);
  const start = useRef<{ x: number; y: number } | null>(null);
  const cur = Math.min(at, n - 1);
  const go = (d: number) => setAt((cur + d + n) % n);
  const swipe = {
    onTouchStart: (e: TouchEvent) => {
      start.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    },
    onTouchEnd: (e: TouchEvent) => {
      if (!start.current) return;
      const dx = e.changedTouches[0].clientX - start.current.x;
      const dy = e.changedTouches[0].clientY - start.current.y;
      start.current = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
    },
  };
  return { cur, setAt, go, swipe };
}

/** ‹ 01 / 04 › */
function Pager({ cur, n, go, color, style }: { cur: number; n: number; go: (d: number) => void; color: string; style?: CSSProperties }) {
  if (n < 2) return null;
  const arrow = (d: number) => (
    <button type="button" onClick={() => go(d)} aria-label={`${((cur + d + n) % n) + 1} / ${n}`} className="flex h-11 w-11 items-center justify-center">
      <svg aria-hidden viewBox="0 0 24 24" width={22} height={22} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
        <path d={d < 0 ? "M20 12H4M10 6l-6 6 6 6" : "M4 12h16M14 6l6 6-6 6"} />
      </svg>
    </button>
  );
  return (
    <div className="mt-5 flex items-center justify-center gap-4" style={{ color }}>
      {arrow(-1)}
      <span className="min-w-[72px] text-center tabular-nums" style={{ fontSize: 14, letterSpacing: "0.12em", ...style }}>
        {pad2(cur + 1)} / {pad2(n)}
      </span>
      {arrow(1)}
    </div>
  );
}

export function Viewer({ photos, onOpen }: Props) {
  const { cur, setAt, swipe } = useTurn(photos.length);
  return (
    <div {...rv("float")}>
      <button type="button" onClick={() => onOpen(cur)} aria-label={`${cur + 1} / ${photos.length}`} {...swipe} className="relative block aspect-[4/5] w-full overflow-hidden rounded-[28px]" style={{ touchAction: "pan-y" }}>
        {photos.map((src, i) => (
          <img key={i} src={src} alt="" loading="lazy" className={`absolute inset-0 ${img}`} style={{ opacity: i === cur ? 1 : 0, scale: i === cur ? "1" : "1.06", transition: "opacity 0.7s ease, scale 1.2s ease" }} />
        ))}
      </button>
      {photos.length > 1 && (
        <div className="mt-3 flex justify-center gap-2.5">
          {photos.map((src, i) => (
            <button key={i} type="button" onClick={() => setAt(i)} aria-label={`${i + 1} / ${photos.length}`} aria-current={i === cur} className="aspect-square max-w-[84px] flex-1 overflow-hidden rounded-[16px]" style={{ opacity: i === cur ? 1 : 0.45, scale: i === cur ? "1" : "0.9", transition: `opacity 0.4s ease, scale 0.5s ${EASE}` }}>
              <img src={src} alt="" loading="lazy" className={img} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function Coverflow({ photos, onOpen, color, style }: Props & { color: string; style?: CSSProperties }) {
  const n = photos.length;
  const { cur, setAt, go, swipe } = useTurn(n);
  return (
    <div {...rv("float")}>
      <div {...swipe} className="relative mx-auto aspect-[100/86] w-full max-w-[520px] overflow-hidden" style={{ perspective: 900, touchAction: "pan-y" }}>
        {photos.map((src, i) => {
          let d = (i - cur + n) % n;
          if (d > n / 2) d -= n;
          const side = Math.sign(d);
          return (
            <button
              key={i}
              type="button"
              onClick={() => (d ? setAt(i) : onOpen(i))}
              aria-label={`${i + 1} / ${n}`}
              tabIndex={Math.abs(d) > 1 ? -1 : 0}
              className="absolute left-[18%] top-0 h-full w-[64%] overflow-hidden rounded-[6px]"
              style={{
                transform: `translateX(${d * 58}%) translateZ(${d ? -160 : 0}px) rotateY(${side * -38}deg)`,
                opacity: Math.abs(d) > 1 ? 0 : d ? 0.5 : 1,
                pointerEvents: Math.abs(d) > 1 ? "none" : "auto",
                zIndex: 10 - Math.abs(d),
                transition: `transform 0.8s ${EASE}, opacity 0.6s ease`,
              }}
            >
              <img src={src} alt="" loading="lazy" className={img} />
            </button>
          );
        })}
      </div>
      <Pager cur={cur} n={n} go={go} color={color} style={style} />
    </div>
  );
}

export function Rope({ photos, onOpen, rope, peg }: Props & { rope: string; peg: string }) {
  return (
    <div {...rv("float")} className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="mx-auto flex w-max pb-10">
        {photos.map((src, i) => (
          <div key={i} className="relative w-[230px] px-3 pt-[26px]">
            <svg aria-hidden viewBox="0 0 100 24" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-6 w-full">
              <path d="M0 3 Q50 33 100 3" fill="none" stroke={rope} strokeWidth={1.6} vectorEffect="non-scaling-stroke" />
            </svg>
            <span aria-hidden className="absolute left-1/2 top-[9px] z-10 h-8 w-[9px] -translate-x-1/2 rounded-[2px]" style={{ background: peg, boxShadow: "0 2px 4px rgba(60,40,20,0.35)" }} />
            <button
              type="button"
              onClick={() => onOpen(i)}
              aria-label={`${i + 1} / ${photos.length}`}
              className="block aspect-[4/5] w-full bg-white p-2 pb-7"
              style={{ transform: `rotate(${[-2.2, 1.6, -1.2, 2.4, -1.8][i % 5]}deg)`, transformOrigin: "50% 0", boxShadow: "0 16px 26px -16px rgba(60,40,20,0.5)" }}
            >
              <img src={src} alt="" loading="lazy" className={img} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Deck({ photos, onOpen, color, style }: Props & { color: string; style?: CSSProperties }) {
  const n = photos.length;
  const { cur, go, swipe } = useTurn(n);
  const LAY = ["none", "translate(7%, 1%) rotate(5deg)", "translate(-7%, 2%) rotate(-5deg)"];
  return (
    <div {...rv("float")}>
      <div {...swipe} className="relative mx-auto aspect-[3/4] w-[74%] max-w-[330px]" style={{ touchAction: "pan-y" }}>
        {photos.map((src, i) => {
          const p = (i - cur + n) % n;
          return (
            <button
              key={i}
              type="button"
              onClick={() => onOpen(i)}
              aria-label={`${i + 1} / ${n}`}
              tabIndex={p ? -1 : 0}
              className="absolute inset-0 overflow-hidden rounded-[22px]"
              style={{
                transform: LAY[p] ?? "scale(0.94)",
                opacity: p > 2 ? 0 : 1,
                pointerEvents: p ? "none" : "auto",
                zIndex: n - p,
                boxShadow: "0 22px 40px -24px rgba(60,20,35,0.6)",
                transition: `transform 0.7s ${EASE}, opacity 0.5s ease`,
              }}
            >
              <img src={src} alt="" loading="lazy" className={img} />
            </button>
          );
        })}
      </div>
      <Pager cur={cur} n={n} go={go} color={color} style={style} />
    </div>
  );
}

export function Slats({ photos, onOpen }: Props) {
  const [open, setOpen] = useState(0);
  return (
    <div {...rv("float")} className="mx-auto flex h-[420px] max-w-[480px] gap-2">
      {photos.map((src, i) => (
        <button
          key={i}
          type="button"
          onClick={() => (i === open ? onOpen(i) : setOpen(i))}
          aria-label={`${i + 1} / ${photos.length}`}
          className="h-full min-w-0 overflow-hidden rounded-[20px]"
          style={{ flex: `${i === open ? 7 : 1} 1 0%`, transition: `flex-grow 0.8s ${EASE}` }}
        >
          <img src={src} alt="" loading="lazy" className={img} />
        </button>
      ))}
    </div>
  );
}

export function Zigzag({ photos, onOpen, style }: Props & { style: CSSProperties }) {
  return (
    <div className="mx-auto max-w-[420px]">
      {photos.map((src, i) => (
        <div key={i} {...rv(i % 2 ? "right" : "left")} className={`relative flex items-center ${i % 2 ? "flex-row-reverse" : ""} ${i ? "-mt-8" : ""}`}>
          <button type="button" onClick={() => onOpen(i)} aria-label={`${i + 1} / ${photos.length}`} className={`w-[74%] shrink-0 overflow-hidden rounded-[4px] ${i % 2 ? "aspect-square" : "aspect-[4/5]"}`} style={{ boxShadow: "0 24px 40px -28px rgba(31,45,77,0.6)" }}>
            <img src={src} alt="" loading="lazy" className={img} />
          </button>
          <span aria-hidden className="flex-1 text-center" style={style}>{i + 1}</span>
        </div>
      ))}
    </div>
  );
}

/** Goes into the design's <StaticCss>. */
export const DRIFT_CSS =
  "@keyframes gal-drift { to { transform: translateX(-50%); } }" +
  ".gal-drift { animation: gal-drift var(--dur) linear infinite; }" +
  ".gal-drift-back { animation-direction: reverse; }" +
  "@media (prefers-reduced-motion: reduce) { .gal-drift { animation: none; } .gal-row { overflow-x: auto; } }";

export function Drift({ photos, onOpen }: Props) {
  const n = photos.length;
  // each half of a track must be wider than the screen for a seamless loop
  const times = Math.max(1, Math.ceil(8 / n));
  const base = Array.from({ length: n * times }, (_, i) => i % n);
  const half = Math.ceil(n / 2);
  const rows = n > 2 ? [base, base.map((i) => (i + half) % n)] : [base];
  return (
    <div {...rv("fade")} data-rv-side="none" className="space-y-3">
      {rows.map((ids, r) => (
        <div key={r} className="gal-row overflow-hidden">
          <div className={`gal-drift flex w-max ${r ? "gal-drift-back" : ""}`} style={{ ["--dur" as string]: `${ids.length * 7}s` }}>
            {[...ids, ...ids].map((i, k) => (
              <button key={k} type="button" onClick={() => onOpen(i)} aria-label={`${i + 1} / ${n}`} aria-hidden={k >= n || r > 0} tabIndex={k >= n || r > 0 ? -1 : 0} className={`mr-3 shrink-0 overflow-hidden rounded-[14px] ${rows.length === 1 ? "h-[340px] w-[256px]" : r ? "h-[180px] w-[240px]" : "h-[260px] w-[196px]"}`}>
                <img src={photos[i]} alt="" loading="lazy" className={img} />
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function Bento({ photos, onOpen }: Props) {
  const n = photos.length;
  const cell = (i: number) => {
    const p = i % 4;
    if (p === 3 || (p === 0 && i === n - 1)) return "col-span-3 row-span-3"; // wide
    if (p === 0) return "col-span-2 row-span-4"; // tall
    return p === 1 && i === n - 1 ? "row-span-4" : "row-span-2"; // beside the tall one
  };
  return (
    <div className="grid grid-cols-3 gap-2 px-4" style={{ gridAutoRows: "clamp(64px, 18.5vw, 130px)" }}>
      {photos.map((src, i) => (
        <button key={i} type="button" onClick={() => onOpen(i)} aria-label={`${i + 1} / ${n}`} {...rv("zoom", (i % 4) * 90)} className={`overflow-hidden rounded-[18px] ${cell(i)}`}>
          <img src={src} alt="" loading="lazy" className={img} />
        </button>
      ))}
    </div>
  );
}

/** Native sideways scrolling, so the photo follows the finger. */
export function Glide({ photos, onOpen, color, line, style }: Props & { color: string; line: string; style?: CSSProperties }) {
  const n = photos.length;
  const track = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);
  const [cur, setCur] = useState(0);
  const onScroll = () => {
    const el = track.current;
    if (!el || !el.clientWidth) return;
    const at = el.scrollLeft / el.clientWidth;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // the photo on its way out lags behind, so the next one slides over it
    el.querySelectorAll("img").forEach((im, i) => {
      im.style.transform = still ? "" : `translateX(${Math.min(1, Math.max(0, at - i)) * 60}%)`;
    });
    if (thumb.current) thumb.current.style.transform = `translateX(${at * 100}%)`;
    setCur(Math.min(n - 1, Math.max(0, Math.round(at))));
  };
  const go = (i: number) => {
    const el = track.current;
    el?.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };
  const arrow = (d: number) => {
    const to = cur + d;
    const end = to < 0 || to >= n;
    return (
      <button type="button" onClick={() => go(to)} disabled={end} aria-label={`${end ? cur + 1 : to + 1} / ${n}`} className="flex h-11 w-11 items-center justify-center transition-opacity duration-300" style={{ opacity: end ? 0.3 : 1 }}>
        <svg aria-hidden viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round">
          <path d={d < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
        </svg>
      </button>
    );
  };
  return (
    <div {...rv("fade")} data-rv-side="none">
      <div ref={track} onScroll={onScroll} className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {photos.map((src, i) => (
          <button key={i} type="button" onClick={() => onOpen(i)} aria-label={`${i + 1} / ${n}`} className="relative block aspect-[4/5] w-full shrink-0 snap-center snap-always overflow-hidden">
            <img src={src} alt="" loading="lazy" className={img} />
          </button>
        ))}
      </div>
      {n > 1 && (
        <div className="mt-4 flex items-center gap-4 pl-7 pr-4" style={{ color }}>
          <span className="shrink-0 tabular-nums" style={{ fontSize: 15, ...style }}>
            {pad2(cur + 1)} / {pad2(n)}
          </span>
          <span aria-hidden className="relative h-px flex-1" style={{ background: line }}>
            <span ref={thumb} className="absolute -top-px left-0 block h-[2px]" style={{ width: `${100 / n}%`, background: "currentColor" }} />
          </span>
          <span className="flex shrink-0">
            {arrow(-1)}
            {arrow(1)}
          </span>
        </div>
      )}
    </div>
  );
}

export function Stagger({ photos, onOpen }: Props) {
  const n = photos.length;
  const col = (side: number) => (
    <div className={`flex min-w-0 flex-1 flex-col gap-3 ${side ? "pt-14" : ""}`}>
      {photos.map((src, i) =>
        i % 2 === side ? (
          <button key={i} type="button" onClick={() => onOpen(i)} aria-label={`${i + 1} / ${n}`} {...rv(side ? "right" : "left")} className={`block w-full overflow-hidden rounded-[20px] ${i % 4 === 1 || i % 4 === 2 ? "aspect-[4/5]" : "aspect-[2/3]"}`}>
            <img src={src} alt="" loading="lazy" className={img} />
          </button>
        ) : null,
      )}
    </div>
  );
  return (
    <div className="flex gap-3 px-4">
      {col(0)}
      {n > 1 && col(1)}
    </div>
  );
}
