"use client";

/**
 * Rosa — a romantic rose garden. Blush paper, rose pink, wine and leaf green.
 * The roses are drawn here as SVG (rings of petals around a curled heart) and
 * bloom as they scroll into view; a rose vine draws itself between sections,
 * the wedding day sits inside a rose wreath and petals drift over the hero
 * and the footer (canvas). Playfair italic headings over Onest.
 * RSVP answers are rose buds that open when chosen; wishes are petal notes.
 */
import { useId, useRef, useState, type CSSProperties } from "react";
import type { Wedding } from "@/lib/supabase";
import FloatingMusic from "../FloatingMusic";
import Lightbox from "../Lightbox";
import { rv, RevealWords } from "../motion";
import { buildInvite, pad2, SECTION_IDS as S, type Lang } from "../kit/data";
import { useRsvp, useWishes, WISH_MAX } from "../kit/guests";
import { LiveCountdown, StaticCss } from "../kit/static";
import { HeroPhoto, softBottom } from "../kit/hero";
import { FooterNote } from "../kit/footer";
import { burstConfetti, CanvasFx } from "../kit/canvas";
import { PaymentLock } from "../kit/nav";

const PAPER = "#FFF7F4";
const SOFT = "#FCEDEF";
const PETAL = "#F7D4DA";
const ROSE = "#D9577A";
const DEEP = "#A8264B";
const WINE = "#5E1530";
const INK = "#3B1626";
const MUTED = "#8A5F6C";
const LEAF = "#5F7F5A";
const LINE = "rgba(168,38,75,0.16)";
const CREAM = "#FFF4F1";

const DISPLAY = "'Playfair', 'Playfair Display', Georgia, serif";
const SANS = "'Onest', system-ui, sans-serif";
const FONTS =
  "@import url('https://fonts.googleapis.com/css2?family=Playfair:ital,wght@0,400;0,500;1,400;1,500&family=Onest:wght@300;400;500;600;700&display=swap');" +
  // roses open (scale + turn), leaves grow from their base, the vine draws itself
  "@keyframes rosa-bloom { from { scale: 0.15; rotate: -70deg; opacity: 0; } }" +
  "@keyframes rosa-grow { from { scale: 0; opacity: 0; } }" +
  ".rosa-bloom, .rosa-bloom-in { transform-box: fill-box; transform-origin: center; }" +
  ".rosa-grow, .rosa-grow-in { transform-box: fill-box; transform-origin: 0% 50%; }" +
  ".rosa-bloom-in { animation: rosa-bloom 1.6s cubic-bezier(0.2, 0.8, 0.2, 1) var(--bd, 0ms) both; }" +
  ".rosa-grow-in { animation: rosa-grow 1.2s cubic-bezier(0.2, 0.8, 0.2, 1) var(--bd, 0ms) both; }" +
  ".rosa-bloom, .rosa-grow { transition: scale 1.4s cubic-bezier(0.2, 0.8, 0.2, 1) var(--bd, 0ms), rotate 1.4s cubic-bezier(0.2, 0.8, 0.2, 1) var(--bd, 0ms), opacity 0.8s ease var(--bd, 0ms); }" +
  "[data-reveal]:not([data-shown]) .rosa-bloom { scale: 0.15; rotate: -70deg; opacity: 0; }" +
  "[data-reveal]:not([data-shown]) .rosa-grow { scale: 0; opacity: 0; }" +
  ".rosa-draw { stroke-dasharray: 1; stroke-dashoffset: 0; transition: stroke-dashoffset 2.2s cubic-bezier(0.4, 0, 0.2, 1); }" +
  "[data-reveal]:not([data-shown]) .rosa-draw { stroke-dashoffset: 1; }" +
  ".rosa-bud { transition: scale 0.6s cubic-bezier(0.3, 1.4, 0.5, 1), rotate 0.6s ease; }" +
  "@media (prefers-reduced-motion: reduce) {" +
  " .rosa-bloom, .rosa-bloom-in, .rosa-grow, .rosa-grow-in { animation: none !important; transition: none !important; scale: 1 !important; rotate: 0deg !important; opacity: 1 !important; }" +
  " .rosa-draw { transition: none !important; stroke-dashoffset: 0 !important; } }";

const cap: CSSProperties = { fontFamily: SANS, fontSize: 11, fontWeight: 600, letterSpacing: "0.28em", textTransform: "uppercase" };
const italic: CSSProperties = { fontFamily: DISPLAY, fontStyle: "italic", fontWeight: 400 };

/* ─── Roses ────────────────────────────────────────────────────────────── */

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Rings of petals from the outside in: radius, petal count, start angle. */
const PETALS = [
  { r: 46, n: 5, off: -90 },
  { r: 36, n: 5, off: -54 },
  { r: 26, n: 4, off: -15 },
  { r: 17, n: 3, off: 35 },
].flatMap((g) =>
  Array.from({ length: g.n }, (_, i) => ({
    d: r2(g.r * 0.56),
    rx: r2(g.r * 0.44),
    ry: r2(g.r * 0.6),
    deg: r2(g.off + (360 / g.n) * i),
  })),
);

type Tone = "rose" | "wine" | "blush";
/** edge, middle, heart */
const TONES: Record<Tone, [string, string, string]> = {
  rose: ["#FCE3E8", "#E2809A", "#A8264B"],
  wine: ["#F0A3B3", "#B93458", "#4E0F26"],
  blush: ["#FFF7F1", "#F5CFC6", "#C9837A"],
};

function RoseDefs({ uid }: { uid: string }) {
  return (
    <defs>
      {(Object.keys(TONES) as Tone[]).map((k) => (
        <radialGradient key={k} id={`${uid}-${k}`} cx="0" cy="0" r="48" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={TONES[k][2]} />
          <stop offset="0.5" stopColor={TONES[k][1]} />
          <stop offset="1" stopColor={TONES[k][0]} />
        </radialGradient>
      ))}
      <linearGradient id={`${uid}-leaf`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#47683F" />
        <stop offset="1" stopColor="#8BAB80" />
      </linearGradient>
    </defs>
  );
}

/** One rose seen from above, centred on 0,0, about 92 units wide. */
function RoseG({ uid, tone, s = 1, rot = 0 }: { uid: string; tone: Tone; s?: number; rot?: number }) {
  const [edge, , heart] = TONES[tone];
  return (
    <g transform={`rotate(${rot}) scale(${s})`}>
      {PETALS.map((p, i) => (
        <ellipse key={i} cx={p.d} cy={0} rx={p.rx} ry={p.ry} transform={`rotate(${p.deg})`} fill={`url(#${uid}-${tone})`} stroke={edge} strokeWidth={1.5} strokeOpacity={0.85} />
      ))}
      <circle r={6.5} fill={heart} />
      <path d="M1.5 -1 C1.5 -4 -3 -4 -3 0 C-3 4.5 4 5 5 0 C6 -6 -1.5 -8.5 -6 -5" fill="none" stroke={edge} strokeWidth={1.3} strokeLinecap="round" strokeOpacity={0.8} />
    </g>
  );
}

/** A leaf growing from 0,0 along +x, 46 units long. */
function LeafG({ uid, s = 1 }: { uid: string; s?: number }) {
  return (
    <g transform={`scale(${s})`}>
      <path d="M0 0 C10 -13 32 -14 46 0 C32 14 10 13 0 0 Z" fill={`url(#${uid}-leaf)`} />
      <path d="M3 0 C16 -1 30 -1 43 0" fill="none" stroke="#EEF4E8" strokeOpacity={0.55} strokeWidth={1} />
    </g>
  );
}

type RoseItem = { k: "r"; x: number; y: number; s: number; tone: Tone; rot?: number };
type LeafItem = { k: "l"; x: number; y: number; s?: number; rot: number };
type SprayItem = RoseItem | LeafItem;

/** Leaves and roses (and an optional stem) in one SVG.
 *  anim "load": they open on page load; "scroll": when the nearest
 *  data-reveal ancestor scrolls into view. */
function Spray({ items, box, stem, anim = "", className, style }: { items: SprayItem[]; box: string; stem?: string; anim?: "" | "load" | "scroll"; className?: string; style?: CSSProperties }) {
  const uid = "r" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const bloom = anim === "load" ? "rosa-bloom-in" : anim === "scroll" ? "rosa-bloom" : undefined;
  const grow = anim === "load" ? "rosa-grow-in" : anim === "scroll" ? "rosa-grow" : undefined;
  const leaves = items.filter((i): i is LeafItem => i.k === "l");
  const roses = items.filter((i): i is RoseItem => i.k === "r");
  return (
    <svg viewBox={box} className={className} style={{ overflow: "visible", ...style }} aria-hidden>
      <RoseDefs uid={uid} />
      {stem && <path d={stem} pathLength={1} className={anim === "scroll" ? "rosa-draw" : undefined} fill="none" stroke={LEAF} strokeWidth={2} strokeLinecap="round" />}
      {leaves.map((l, i) => (
        <g key={`l${i}`} transform={`translate(${l.x} ${l.y}) rotate(${l.rot})`}>
          <g className={grow} style={{ ["--bd" as string]: `${250 + i * 70}ms` } as CSSProperties}>
            <LeafG uid={uid} s={l.s} />
          </g>
        </g>
      ))}
      {roses.map((r, i) => (
        <g key={`r${i}`} transform={`translate(${r.x} ${r.y})`}>
          <g className={bloom} style={{ ["--bd" as string]: `${400 + i * 160}ms` } as CSSProperties}>
            <RoseG uid={uid} tone={r.tone} s={r.s} rot={r.rot} />
          </g>
        </g>
      ))}
    </svg>
  );
}

function MiniRose({ size = 18, tone = "rose", className, style }: { size?: number; tone?: Tone; className?: string; style?: CSSProperties }) {
  const uid = "m" + useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg viewBox="-50 -50 100 100" width={size} height={size} aria-hidden className={`inline-block shrink-0 ${className ?? ""}`} style={style}>
      <RoseDefs uid={uid} />
      <RoseG uid={uid} tone={tone} />
    </svg>
  );
}

/* compositions */

const CORNER: SprayItem[] = [
  { k: "l", x: 92, y: 88, rot: 10, s: 1.45 },
  { k: "l", x: 74, y: 76, rot: 205, s: 1.3 },
  { k: "l", x: 112, y: 58, rot: -70, s: 1.15 },
  { k: "l", x: 64, y: 108, rot: 128, s: 1.2 },
  { k: "l", x: 128, y: 96, rot: 48, s: 0.95 },
  { k: "r", x: 80, y: 80, s: 1.05, tone: "wine" },
  { k: "r", x: 146, y: 56, s: 0.7, tone: "rose", rot: 30 },
  { k: "r", x: 50, y: 140, s: 0.6, tone: "blush", rot: -20 },
  { k: "r", x: 126, y: 126, s: 0.42, tone: "rose", rot: 60 },
];

const GARLAND_STEM = "M8 60 C70 20 120 80 200 45 S330 15 392 55";
const GARLAND: SprayItem[] = [
  { k: "l", x: 53, y: 46, rot: -62, s: 0.72 },
  { k: "l", x: 145, y: 56, rot: 40, s: 0.72 },
  { k: "l", x: 255, y: 26, rot: -138, s: 0.7 },
  { k: "l", x: 347, y: 32, rot: 52, s: 0.72 },
  { k: "l", x: 200, y: 45, rot: -155, s: 0.9 },
  { k: "l", x: 200, y: 45, rot: 22, s: 0.9 },
  { k: "l", x: 20, y: 54, rot: 160, s: 0.5 },
  { k: "l", x: 383, y: 50, rot: -20, s: 0.5 },
  { k: "r", x: 200, y: 45, s: 0.6, tone: "wine" },
  { k: "r", x: 97, y: 51, s: 0.36, tone: "rose", rot: 40 },
  { k: "r", x: 303, y: 22, s: 0.38, tone: "blush", rot: -30 },
];

const WREATH: SprayItem[] = [
  ...Array.from({ length: 18 }, (_, k): SprayItem => {
    const a = (k * 20 * Math.PI) / 180;
    return { k: "l", x: r2(Math.cos(a) * 100), y: r2(Math.sin(a) * 100), rot: k * 20 + 90 + (k % 2 ? -28 : 28), s: 0.62 };
  }),
  ...([
    [90, 0.6, "wine"],
    [62, 0.4, "rose"],
    [118, 0.4, "blush"],
    [245, 0.36, "rose"],
    [272, 0.28, "blush"],
  ] as const).map(([deg, s, tone], i): SprayItem => {
    const a = (deg * Math.PI) / 180;
    return { k: "r", x: r2(Math.cos(a) * 100), y: r2(Math.sin(a) * 100), s, tone, rot: i * 47 };
  }),
];
const WREATH_STEM = "M100 0 A100 100 0 1 1 -100 0 A100 100 0 1 1 100 0";

const TRIO: SprayItem[] = [
  { k: "l", x: 0, y: 0, rot: 192, s: 1 },
  { k: "l", x: 0, y: 0, rot: -12, s: 1 },
  { k: "l", x: 0, y: 4, rot: 150, s: 0.7 },
  { k: "l", x: 0, y: 4, rot: 30, s: 0.7 },
  { k: "r", x: 0, y: 0, s: 0.5, tone: "wine" },
];

/* ─── Pieces ───────────────────────────────────────────────────────────── */

function Head({ label, title }: { label?: string; title?: string }) {
  return (
    <div className="mb-9 text-center">
      <div {...rv("fade")} className="flex items-center justify-center gap-3" style={{ ...cap, color: DEEP }}>
        <span className="h-px w-8" style={{ background: ROSE, opacity: 0.5 }} />
        {label ? (
          <>
            <MiniRose size={18} tone="wine" />
            {label}
            <MiniRose size={18} tone="wine" />
          </>
        ) : (
          <MiniRose size={22} tone="wine" />
        )}
        <span className="h-px w-8" style={{ background: ROSE, opacity: 0.5 }} />
      </div>
      {title && <RevealWords as="h2" text={title} className="mt-4 block" style={{ ...italic, fontSize: 38, lineHeight: 1.12, color: WINE }} />}
    </div>
  );
}

function Vine({ flip = false }: { flip?: boolean }) {
  return (
    <div {...rv("fade")} className="px-6 py-2">
      <Spray items={GARLAND} stem={GARLAND_STEM} box="0 0 400 80" anim="scroll" className="mx-auto block w-full max-w-[380px]" style={flip ? { transform: "scaleX(-1)" } : undefined} />
    </div>
  );
}

const TONE_CYCLE: Tone[] = ["wine", "rose", "blush"];

export default function Rosa({ wedding, defaultLang = "kk" }: { wedding: Wedding; defaultLang?: Lang }) {
  // The language is chosen on the opening screen (WeddingLanguageGate).
  const lang = defaultLang;
  const inv = buildInvite(wedding, lang, "man");
  const t = inv.t;
  const [view, setView] = useState<number | null>(null);
  const rsvpBox = useRef<HTMLDivElement>(null);
  const rsvp = useRsvp(inv.id, inv.lang, inv.kind, () => burstConfetti([ROSE, PETAL, DEEP, "#ffffff"], rsvpBox.current));
  const wishes = useWishes(inv.id, inv.lang, inv.kind);
  const [showAll, setShowAll] = useState(false);
  const field: CSSProperties = { background: PAPER, border: `1px solid ${LINE}`, color: INK };

  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ background: PAPER, color: INK, fontFamily: SANS }}>
      <StaticCss css={FONTS} />
      {inv.locked && <PaymentLock text={t.locked} font={DISPLAY} />}
      <FloatingMusic src={inv.song} color={CREAM} background={DEEP} />

      {/* ─── HERO: the whole photo, edge to edge, fading into the names ─── */}
      <header id={S.hero} className="relative overflow-hidden pb-16 text-center">
        <CanvasFx kind="petals" colors={[ROSE, "#EFA3B5", PETAL]} density={0.6} style={softBottom} />
        <HeroPhoto src={inv.mainPhoto} fallback={PETAL} fade fadeHeight={26} />

        <div className="relative px-6">
          <h1 className="relative mt-4 hero-in" style={{ ...italic, fontSize: "clamp(44px, 13vw, 62px)", lineHeight: 1.02, color: WINE, ["--d" as string]: "250ms" }}>
            {inv.names[0]}
            {inv.names[1] && (
              <>
                <span className="my-1 block" style={{ fontSize: "0.62em", color: ROSE }}>&amp;</span>
                {inv.names[1]}
              </>
            )}
          </h1>
          {inv.date && (
            <div className="relative mx-auto mt-8 flex w-fit items-center gap-3 hero-in" style={{ ["--d" as string]: "450ms" }}>
              <span className="h-px w-8" style={{ background: ROSE, opacity: 0.6 }} />
              <span style={{ ...cap, letterSpacing: "0.22em", color: INK }}>{inv.dots}</span>
              {inv.date.time && <span className="text-[13px] font-medium" style={{ color: MUTED }}>{inv.date.time}</span>}
              <span className="h-px w-8" style={{ background: ROSE, opacity: 0.6 }} />
            </div>
          )}
        </div>
      </header>

      {/* ─── INVITATION ─── */}
      <section id={S.invite} className="relative px-6 pt-6 pb-14 text-center">
        <Head />
        <div {...rv("rise")} className="mx-auto max-w-[380px]">
          {inv.invitation.split("\n").map((line, i) => (
            <p key={i} className={i ? "mt-4" : ""} style={i ? { fontSize: 16.5, lineHeight: 1.7, color: MUTED } : { ...italic, fontSize: 26, lineHeight: 1.3, color: WINE }}>
              {line}
            </p>
          ))}
        </div>
        {inv.organizer && (
          <div {...rv("rise")} className="mx-auto mt-9 w-fit">
            <p style={{ ...cap, fontSize: 10, color: MUTED }}>{t.hosts}</p>
            <p className="mt-2" style={{ ...italic, fontSize: 26, color: DEEP }}>{inv.organizer}</p>
          </div>
        )}
      </section>

      <Vine />

      {/* ─── DATE: the day inside a rose wreath ─── */}
      {inv.date && (
        <section id={S.date} className="px-6 py-14 text-center">
          <Head label={t.date} title={t.save} />
          <div {...rv("zoom")} className="relative mx-auto w-[86%] max-w-[300px]">
            <Spray items={WREATH} stem={WREATH_STEM} box="-135 -135 270 270" anim="scroll" className="block w-full" />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span style={{ ...cap, fontSize: 10.5, color: DEEP }}>{inv.month}</span>
              <span style={{ fontFamily: DISPLAY, fontWeight: 400, fontSize: 84, lineHeight: 1, color: WINE }}>{pad2(inv.date.day)}</span>
              <span style={{ ...italic, fontSize: 20, color: MUTED }}>{inv.date.year}</span>
            </div>
          </div>
          <div {...rv("rise")} className="mx-auto mt-8 grid max-w-[340px] grid-cols-2 overflow-hidden rounded-[24px]" style={{ background: "#fff", border: `1px solid ${LINE}` }}>
            <div className="px-3 py-4">
              <p style={{ ...cap, fontSize: 9.5, letterSpacing: "0.2em", color: MUTED }}>{t.weekday}</p>
              <p className="mt-1.5 capitalize" style={{ ...italic, fontSize: 22, color: WINE }}>{inv.weekday}</p>
            </div>
            <div className="px-3 py-4" style={{ borderLeft: `1px solid ${LINE}` }}>
              <p style={{ ...cap, fontSize: 9.5, letterSpacing: "0.2em", color: MUTED }}>{t.startsAt}</p>
              <p className="mt-1.5" style={{ ...italic, fontSize: 22, color: WINE }}>{inv.date.time ?? "—"}</p>
            </div>
          </div>
          <LiveCountdown date={inv.date?.date}>
            {(cd) =>
              cd && cd.state !== "past" && (
                <div {...rv("rise", 100)} className="mx-auto mt-9 max-w-[360px] tabular-nums">
                  <p style={{ ...cap, fontSize: 10.5, color: DEEP }}>{cd.state === "today" ? t.today : t.countdown}</p>
                  {cd.state === "before" && (
                    <div className="mt-4 grid grid-cols-4 gap-2.5">
                      {cd.parts.map((v, i) => (
                        <div key={i} className="flex aspect-square flex-col items-center justify-center" style={{ background: i % 2 ? "#fff" : SOFT, border: `1px solid ${LINE}`, borderRadius: i % 2 ? "0 58% 0 58%" : "58% 0 58% 0" }}>
                          <span style={{ fontFamily: DISPLAY, fontSize: 28, lineHeight: 1, color: WINE, fontVariantNumeric: "tabular-nums" }}>{i ? pad2(v) : v}</span>
                          <span className="mt-1" style={{ ...cap, fontSize: 8.5, letterSpacing: "0.14em", color: MUTED }}>{t.unitsShort[i]}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            }
          </LiveCountdown>
          {inv.calendar && (
            <a {...rv("rise")} href={inv.calendar} target="_blank" rel="noopener noreferrer" className="mx-auto mt-8 flex w-fit items-center gap-2 rounded-full px-6 py-3 text-[14px] font-semibold" style={{ background: WINE, color: CREAM }}>
              <MiniRose size={16} tone="rose" />
              {t.addToCalendar}
            </a>
          )}
        </section>
      )}

      {/* ─── PROGRAM: buds along a stem ─── */}
      {inv.has.program && (
        <section id={S.program} className="px-6 py-16" style={{ background: SOFT }}>
          <Head label={t.program} title={t.programFull} />
          <ol className="relative mx-auto max-w-[370px]">
            <span aria-hidden className="absolute bottom-6 left-[21px] top-6 w-[2px] rounded-full" style={{ background: `linear-gradient(${LEAF}, ${ROSE})`, opacity: 0.45 }} />
            {inv.program.map((p, i) => (
              <li key={i} {...rv("rise", i * 90)} className="relative flex items-center gap-4 py-2.5">
                <span className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full" style={{ background: "#fff", boxShadow: `0 0 0 1px ${LINE}, 0 6px 16px -10px rgba(94,21,48,0.5)` }}>
                  <MiniRose size={30} tone={TONE_CYCLE[i % 3]} />
                </span>
                <div className="flex-1 rounded-[20px] px-4 py-3 text-left" style={{ background: "#fff", border: `1px solid ${LINE}` }}>
                  <p style={{ ...italic, fontSize: 22, lineHeight: 1.1, color: DEEP }}>{p.time || "—"}</p>
                  <p className="mt-1 text-[15.5px] leading-snug">{p.title}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* ─── VENUE ─── */}
      {inv.has.venue && (
        <section id={S.venue} className="px-6 py-16 text-center">
          <Head label={t.venue} title={inv.venueName ?? t.venueFull} />
          {inv.venuePhoto && (
            <div {...rv("zoom")} className="relative mx-auto max-w-[330px]">
              <img src={inv.venuePhoto} alt="" loading="lazy" className="block aspect-[4/5] w-full object-cover" style={{ borderRadius: "999px 999px 26px 26px", boxShadow: `0 0 0 6px ${PAPER}, 0 0 0 7px ${PETAL}` }} />
              <div className="pointer-events-none absolute -bottom-[8%] -right-[14%] w-[52%]" style={{ transform: "rotate(170deg)" }}>
                <Spray items={CORNER} box="0 0 200 180" anim="scroll" className="block w-full" />
              </div>
            </div>
          )}
          {inv.venueAddress && (
            <p {...rv("rise")} className="mx-auto mt-8 max-w-[340px] text-[16.5px] leading-relaxed" style={{ color: INK }}>
              {inv.venueAddress}
            </p>
          )}
          {inv.location.mapsUrl && (
            <a {...rv("rise")} href={inv.location.mapsUrl} target="_blank" rel="noopener noreferrer" className="mx-auto mt-6 flex w-fit items-center gap-2 rounded-full px-6 py-3 text-[14px] font-semibold" style={{ border: `1.5px solid ${DEEP}`, color: DEEP }}>
              {t.route} →
            </a>
          )}
        </section>
      )}

      <Vine flip />

      {/* ─── COUPLE ─── */}
      {inv.has.couple && (
        <section id={S.couple} className="px-6 py-14 text-center">
          <Head label={t.couple} title={inv.coupleLine} />
          {inv.couple.length > 0 && (
            <div className="relative mx-auto flex max-w-[380px] justify-center gap-4">
              {inv.couple.map((p, i) => (
                <figure key={i} {...rv("rise", i * 140)} className={`w-1/2 ${i ? "mt-12" : ""}`}>
                  <div className="overflow-hidden" style={{ borderRadius: "999px", aspectRatio: "3 / 4", boxShadow: `0 0 0 5px #fff, 0 0 0 6px ${PETAL}` }}>
                    {p.photo ? <img src={p.photo} alt={p.name} loading="lazy" className="h-full w-full object-cover" /> : <div className="h-full w-full" style={{ background: PETAL }} />}
                  </div>
                  <figcaption className="mt-4">
                    <p style={{ ...italic, fontSize: 23, lineHeight: 1.15, color: WINE }}>{p.name}</p>
                    {p.link && (
                      <a href={p.link} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-[12.5px] font-medium" style={{ color: ROSE }}>
                        {p.handle}
                      </a>
                    )}
                  </figcaption>
                </figure>
              ))}
              {inv.couple.length === 2 && (
                <div {...rv("zoom", 200)} className="pointer-events-none absolute left-1/2 top-[38%] z-10 w-32 -translate-x-1/2">
                  <Spray items={TRIO} box="-60 -40 120 80" anim="scroll" className="block w-full" />
                </div>
              )}
            </div>
          )}
          {inv.poem && (
            <blockquote {...rv("rise")} className="mx-auto mt-12 max-w-[360px]" style={{ ...italic, fontSize: 20, lineHeight: 1.6, color: INK }}>
              <MiniRose size={26} tone="rose" className="mb-3" />
              {inv.poem.split("\n").map((l, i) => (
                <span key={i} className="block">{l}</span>
              ))}
            </blockquote>
          )}
        </section>
      )}

      {/* ─── GALLERY ─── */}
      {inv.has.gallery && (
        <section id={S.gallery} className="px-5 py-14">
          <Head label={t.gallery} title={t.galleryTitle} />
          <div className="mx-auto grid max-w-[420px] grid-cols-2 gap-3">
            {inv.gallery.map((src, i) => {
              const wide = i % 3 === 0;
              return (
                <div key={i} {...rv("zoom", (i % 2) * 90)} className={wide ? "col-span-2" : ""}>
                  <button type="button" onClick={() => setView(i)} className="block w-full overflow-hidden" style={{ borderRadius: wide ? 26 : "999px 999px 22px 22px" }}>
                    <img src={src} alt="" loading="lazy" className={`block w-full object-cover ${wide ? "aspect-[16/11]" : "aspect-[3/4]"}`} />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ─── INFO ─── */}
      {inv.has.info && (
        <section id={S.info} className="px-6 py-14">
          <Head label={t.info} title={t.infoTitle} />
          <div className="mx-auto max-w-[380px] space-y-3">
            {inv.info.map((it, i) => (
              <div key={i} {...rv("rise", i * 80)} className="flex gap-3.5 rounded-[22px] p-4" style={{ background: "#fff", border: `1px solid ${LINE}` }}>
                <MiniRose size={28} tone={TONE_CYCLE[i % 3]} className="mt-0.5" />
                <div>
                  <p style={{ ...cap, fontSize: 10, letterSpacing: "0.2em", color: DEEP }}>{it.title}</p>
                  <p className="mt-1.5 text-[15.5px] leading-relaxed">{it.text}</p>
                </div>
              </div>
            ))}
            {inv.tel && (
              <a {...rv("rise")} href={inv.tel} className="flex items-center justify-center gap-2 rounded-full py-3.5 text-[14.5px] font-semibold" style={{ border: `1.5px solid ${DEEP}`, color: DEEP }}>
                {t.call} · {inv.phone}
              </a>
            )}
          </div>
        </section>
      )}

      {/* ─── RSVP: rose buds that open when chosen ─── */}
      <section id={S.rsvp} className="px-5 py-16" style={{ background: SOFT }}>
        <Head label={t.rsvp} title={t.rsvpTitle} />
        <div ref={rsvpBox} {...rv("zoom")} className="relative mx-auto max-w-[400px] rounded-[32px] px-6 pt-10 pb-7" style={{ background: "#fff", boxShadow: "0 26px 60px -34px rgba(94,21,48,0.5)" }}>
          <div className="pointer-events-none absolute left-1/2 top-0 w-28 -translate-x-1/2 -translate-y-1/2">
            <Spray items={TRIO} box="-60 -40 120 80" anim="scroll" className="block w-full" />
          </div>
          {rsvp.done ? (
            <div className="py-3 text-center">
              <Spray items={[{ k: "r", x: 0, y: 0, s: 1, tone: "wine" }]} box="-50 -50 100 100" anim="load" className="mx-auto block w-20" />
              <p className="mt-4" style={{ ...italic, fontSize: 40, lineHeight: 1.05, color: WINE }}>{rsvp.t.thanks}</p>
              <p className="mt-3 text-[15px]" style={{ color: MUTED }}>{rsvp.t.received}</p>
              <button type="button" onClick={rsvp.again} className="mt-5 text-[13px] font-semibold underline underline-offset-4" style={{ color: DEEP }}>
                {rsvp.t.another}
              </button>
            </div>
          ) : (
            <>
              <p className="text-center text-[15px] leading-relaxed" style={{ color: MUTED }}>{t.rsvpHint}</p>
              <label className="mt-6 block">
                <span style={{ ...cap, fontSize: 10, letterSpacing: "0.2em", color: DEEP }}>{rsvp.t.name}</span>
                <input
                  value={rsvp.name}
                  onChange={(e) => rsvp.setName(e.target.value)}
                  placeholder={rsvp.t.namePlaceholder}
                  className="mt-1 w-full bg-transparent py-2 text-[21px] outline-none placeholder:text-[#D8B1BC]"
                  style={{ ...italic, color: INK, borderBottom: `1.5px solid ${ROSE}` }}
                />
              </label>
              <p className="mt-7" style={{ ...cap, fontSize: 10, letterSpacing: "0.2em", color: DEEP }}>{rsvp.t.question}</p>
              <div role="radiogroup" className="mt-3 space-y-2.5">
                {rsvp.t.options.map((o) => {
                  const on = rsvp.status === o.value;
                  return (
                    <button
                      key={o.value}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => rsvp.setStatus(o.value)}
                      className="flex w-full items-center gap-3 rounded-full py-2 pl-2 pr-5 text-left transition-colors duration-300"
                      style={{ background: on ? WINE : PAPER, color: on ? CREAM : INK, border: `1px solid ${on ? WINE : LINE}` }}
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full" style={{ background: on ? "rgba(255,255,255,0.14)" : "#fff" }}>
                        <span className="rosa-bud flex" style={{ scale: on ? "1" : "0.66", rotate: on ? "0deg" : "-60deg" }}>
                          <MiniRose size={32} tone={on ? "rose" : "blush"} />
                        </span>
                      </span>
                      <span className="text-[15.5px] font-medium">{o.label}</span>
                      {on && <span className="ml-auto text-[14px]">✓</span>}
                    </button>
                  );
                })}
              </div>
              {rsvp.error && <p className="mt-3 text-[13px] font-medium text-red-700">{rsvp.error}</p>}
              <button
                type="button"
                onClick={rsvp.submit}
                disabled={!rsvp.canSubmit}
                className="mt-6 w-full rounded-full py-4 text-[15px] font-semibold tracking-[0.06em] transition-opacity disabled:opacity-40"
                style={{ background: `linear-gradient(135deg, ${ROSE}, ${DEEP})`, color: "#fff", boxShadow: "0 14px 30px -14px rgba(168,38,75,0.7)" }}
              >
                {rsvp.loading ? rsvp.t.sending : rsvp.t.send}
              </button>
            </>
          )}
        </div>
      </section>

      {/* ─── WISHES: petal notes ─── */}
      <section id={S.wishes} className="px-5 py-16">
        <Head label={t.wishes} title={t.wishesTitle} />
        <div {...rv("rise")} className="mx-auto max-w-[400px] rounded-[28px] p-5" style={{ background: "#fff", border: `1px solid ${LINE}`, boxShadow: "0 20px 50px -36px rgba(94,21,48,0.45)" }}>
          <input
            value={wishes.name}
            onChange={(e) => wishes.setName(e.target.value)}
            placeholder={wishes.t.namePlaceholder}
            aria-label={wishes.t.name}
            className="w-full rounded-full px-4 py-3 text-[15px] outline-none"
            style={field}
          />
          <textarea
            value={wishes.text}
            onChange={(e) => wishes.setText(e.target.value)}
            placeholder={wishes.t.messagePlaceholder}
            aria-label={wishes.t.message}
            rows={4}
            maxLength={WISH_MAX}
            className="mt-3 w-full resize-none rounded-[20px] px-4 py-3 text-[15px] leading-relaxed outline-none"
            style={field}
          />
          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="text-[12px]" style={{ color: wishes.error ? "#b91c1c" : MUTED }}>
              {wishes.error || (wishes.sent ? wishes.t.sent : `${wishes.text.length}/${WISH_MAX}`)}
            </span>
            <button type="button" onClick={wishes.submit} disabled={!wishes.canSubmit} className="rounded-full px-6 py-3 text-[14px] font-semibold transition-opacity disabled:opacity-40" style={{ background: WINE, color: CREAM }}>
              {wishes.loading ? wishes.t.sending : wishes.t.send}
            </button>
          </div>
        </div>

        <div className="mx-auto mt-8 max-w-[400px] space-y-3">
          {wishes.list.length === 0 && <p className="py-4 text-center" style={{ ...italic, fontSize: 20, color: MUTED }}>{wishes.t.empty}</p>}
          {(showAll ? wishes.list : wishes.list.slice(0, 4)).map((m, i) => (
            <div key={m.id} className={i % 2 ? "ml-8" : "mr-8"}>
              <div className="px-5 py-4" style={{ background: i % 2 ? SOFT : "#fff", border: `1px solid ${LINE}`, borderRadius: i % 2 ? "26px 26px 6px 26px" : "26px 26px 26px 6px" }}>
                <div className="flex items-center gap-2">
                  <MiniRose size={20} tone={TONE_CYCLE[i % 3]} />
                  <span className="min-w-0 truncate" style={{ ...italic, fontSize: 18, color: WINE }}>{m.sender_name}</span>
                  <span className="ml-auto shrink-0 text-[11px]" style={{ color: MUTED }}>{wishes.date(m.created_at)}</span>
                </div>
                <p className="mt-2 whitespace-pre-line break-words text-[15px] leading-relaxed">{m.message}</p>
              </div>
            </div>
          ))}
          {wishes.list.length > 4 && (
            <button type="button" onClick={() => setShowAll((v) => !v)} className="mx-auto mt-2 block rounded-full px-5 py-2.5 text-[13px] font-semibold" style={{ border: `1px solid ${LINE}`, color: DEEP, background: "#fff" }}>
              {showAll ? wishes.t.less : wishes.t.more(wishes.list.length - 4)}
            </button>
          )}
        </div>
      </section>

      {/* ─── FOOTER: wine, petals, closing words + heart + contact ─── */}
      <footer className="relative overflow-hidden pb-28 pt-4 text-center" style={{ background: WINE, color: CREAM }}>
        <CanvasFx kind="petals" colors={["#F2A7B4", "#E2809A", "#FCE3E8"]} density={0.6} />
        <Vine />
        <div className="relative px-6 pt-4">
          <p style={{ ...cap, color: "#F2A7B4" }}>{t.withLove}</p>
          <p className="mt-3" style={{ ...italic, fontSize: 44, lineHeight: 1.08 }}>{inv.coupleLine}</p>
          <p className="mt-3 text-[15px]" style={{ color: "rgba(255,244,241,0.75)" }}>{t.footer}</p>
          <FooterNote
            t={t}
            className="mt-12"
            theme={{ color: CREAM, muted: "rgba(255,244,241,0.7)", accent: "#F2A7B4", line: "rgba(255,244,241,0.25)", font: SANS, display: DISPLAY, displayStyle: { fontStyle: "italic", fontSize: 30 }, button: { background: CREAM, color: WINE } }}
          />
        </div>
      </footer>

      {view !== null && <Lightbox urls={inv.gallery} index={view} onClose={() => setView(null)} onIndex={setView} closeLabel={t.close} />}
    </div>
  );
}
