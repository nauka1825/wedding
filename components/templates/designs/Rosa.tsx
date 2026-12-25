"use client";

/**
 * Rosa — a romantic rose garden. Blush paper, rose pink, wine and leaf green.
 * The roses are painted here as SVG in a watercolour-and-ink manner: a soft
 * wash of colour under a fine ink line that draws itself as it scrolls into
 * view. A rose garland draws itself between sections, the day sits on a card
 * under a bouquet, photos keep their soft rounded corners (no arches, no
 * circles) and petals drift over the hero and the footer (canvas).
 * Playfair italic headings over Onest.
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
import { EM, fitFont } from "../kit/fit";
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
const EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";
const FONTS =
  "@import url('https://fonts.googleapis.com/css2?family=Playfair:ital,wght@0,400;0,500;1,400;1,500&family=Onest:wght@300;400;500;600;700&display=swap');" +
  // the colour wash swells in, leaves grow from their base, ink lines draw
  // themselves (dash 1, gap 1.2: hidden at offset 1.1 with no dot at the start)
  "@keyframes rosa-wash { from { scale: 0.5; opacity: 0; } }" +
  "@keyframes rosa-grow { from { scale: 0; opacity: 0; } }" +
  "@keyframes rosa-ink { from { stroke-dashoffset: 1.1; } }" +
  ".rosa-wash, .rosa-wash-in { transform-box: fill-box; transform-origin: center; }" +
  ".rosa-grow, .rosa-grow-in { transform-box: fill-box; transform-origin: 0% 50%; }" +
  ".rosa-ink, .rosa-ink-in, .rosa-draw { stroke-dasharray: 1 1.2; stroke-dashoffset: 0; }" +
  `.rosa-wash-in { animation: rosa-wash 1.4s ${EASE} var(--bd, 0ms) both; }` +
  `.rosa-grow-in { animation: rosa-grow 1.2s ${EASE} var(--bd, 0ms) both; }` +
  ".rosa-ink-in { animation: rosa-ink 1s ease-out var(--bd, 0ms) both; }" +
  `.rosa-wash, .rosa-grow { transition: scale 1.3s ${EASE} var(--bd, 0ms), opacity 0.9s ease var(--bd, 0ms); }` +
  ".rosa-ink { transition: stroke-dashoffset 1s ease-out var(--bd, 0ms); }" +
  ".rosa-draw { transition: stroke-dashoffset 2.2s cubic-bezier(0.4, 0, 0.2, 1); }" +
  "[data-reveal]:not([data-shown]) .rosa-wash { scale: 0.5; opacity: 0; }" +
  "[data-reveal]:not([data-shown]) .rosa-grow { scale: 0; opacity: 0; }" +
  "[data-reveal]:not([data-shown]) .rosa-ink, [data-reveal]:not([data-shown]) .rosa-draw { stroke-dashoffset: 1.1; }" +
  ".rosa-bud { transition: scale 0.6s cubic-bezier(0.3, 1.4, 0.5, 1), rotate 0.6s ease; }" +
  "@media (prefers-reduced-motion: reduce) {" +
  " .rosa-wash, .rosa-wash-in, .rosa-grow, .rosa-grow-in { animation: none !important; transition: none !important; scale: 1 !important; opacity: 1 !important; }" +
  " .rosa-ink, .rosa-ink-in, .rosa-draw { animation: none !important; transition: none !important; stroke-dashoffset: 0 !important; } }";

const cap: CSSProperties = { fontFamily: SANS, fontSize: 11, fontWeight: 600, letterSpacing: "0.28em", textTransform: "uppercase" };
const italic: CSSProperties = { fontFamily: DISPLAY, fontStyle: "italic", fontWeight: 400 };
const lining: CSSProperties = { fontVariantNumeric: "lining-nums" };

/* ─── Roses: watercolour wash + ink line ───────────────────────────────── */

const r2 = (n: number) => Math.round(n * 100) / 100;

/** A soft, slightly uneven round patch of colour (closed Catmull-Rom curve). */
function blob(r: number, seed: number, wobble = 0.1, n = 9): string {
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + wobble * Math.sin(seed * 1.7 + i * 2.3) + wobble * 0.6 * Math.cos(seed + i * 3.1);
    return [Math.cos(a) * r * k, Math.sin(a) * r * k * 0.92];
  });
  let d = `M${r2(pts[0][0])} ${r2(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i + n - 1) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += ` C${r2(p1[0] + (p2[0] - p0[0]) / 6)} ${r2(p1[1] + (p2[1] - p0[1]) / 6)} ${r2(p2[0] - (p3[0] - p1[0]) / 6)} ${r2(p2[1] - (p3[1] - p1[1]) / 6)} ${r2(p2[0])} ${r2(p2[1])}`;
  }
  return d + "Z";
}

/** The ink drawing of a rose seen from above: petals as crescents that wind
 *  outward from the heart, each ending in a small turned-back lip. */
function inkArcs(n: number, r0: number, step: number, sweep: number, turn: number, ecc: number): string[] {
  return Array.from({ length: n }, (_, k) => {
    const r = r0 + k * step;
    const a0 = (k * turn * Math.PI) / 180;
    const sw = ((sweep + (k % 3) * 18) * Math.PI) / 180;
    const mid = a0 + sw / 2;
    const cx = -Math.cos(mid) * r * ecc;
    const cy = -Math.sin(mid) * r * ecc * 0.8;
    const pts = Array.from({ length: 25 }, (_, i) => {
      const a = a0 + (sw * i) / 24;
      return `${r2(cx + Math.cos(a) * r)} ${r2(cy + Math.sin(a) * r * 0.86)}`;
    });
    const end = a0 + sw;
    const ex = cx + Math.cos(end) * r;
    const ey = cy + Math.sin(end) * r * 0.86;
    const ta = end + 0.9;
    return `M${pts.join(" L")} Q${r2(ex + Math.cos(ta) * 3)} ${r2(ey + Math.sin(ta) * 3)} ${r2(ex + Math.cos(ta + 0.7) * 4.5)} ${r2(ey + Math.sin(ta + 0.7) * 4.5)}`;
  });
}

const ROSE_INK = [inkArcs(10, 2, 3.4, 220, 137, 0.22), inkArcs(9, 2.5, 3.6, 200, 112, 0.18)];
const WASH_OUT = [blob(36, 1), blob(35, 4)];
const WASH_IN = [blob(20, 2, 0.14), blob(19, 7, 0.14)];
const LEAF_D = "M0 0 C10 -12 30 -13 44 0 C30 13 10 12 0 0 Z";
const LEAF_VEINS = "M2 0 C16 -1 30 -1 42 0 M13 -0.5 L21 -6 M24 -0.5 L31 -5 M13 0.5 L21 6 M24 0.5 L31 5";
const BUD_D = "M0 -15 C8 -10 9 1 0 6 C-9 1 -8 -10 0 -15 Z";

type Tone = "rose" | "wine" | "blush";
/** wash outside, wash at the heart, ink */
const TONES: Record<Tone, [string, string, string]> = {
  rose: ["#F4B3C3", "#E26F8F", "#8E2346"],
  wine: ["#E792A9", "#B8325C", "#5E1530"],
  blush: ["#FAD7CC", "#EE9F95", "#A9545F"],
};

function RoseDefs({ uid }: { uid: string }) {
  return (
    <defs>
      {(Object.keys(TONES) as Tone[]).map((k) => (
        <g key={k}>
          <radialGradient id={`${uid}-${k}-o`}>
            <stop offset="0" stopColor={TONES[k][0]} stopOpacity={0.95} />
            <stop offset="0.75" stopColor={TONES[k][0]} stopOpacity={0.8} />
            <stop offset="1" stopColor={TONES[k][0]} stopOpacity={0.35} />
          </radialGradient>
          <radialGradient id={`${uid}-${k}-i`}>
            <stop offset="0" stopColor={TONES[k][1]} stopOpacity={0.95} />
            <stop offset="1" stopColor={TONES[k][1]} stopOpacity={0} />
          </radialGradient>
        </g>
      ))}
      <linearGradient id={`${uid}-leaf`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#557A4F" stopOpacity={0.92} />
        <stop offset="1" stopColor="#A9C29B" stopOpacity={0.85} />
      </linearGradient>
    </defs>
  );
}

type Anim = "" | "load" | "scroll";
const cls = (anim: Anim, name: string) => (anim === "load" ? `${name}-in` : anim === "scroll" ? name : undefined);
const delay = (ms: number) => ({ ["--bd" as string]: `${ms}ms` }) as CSSProperties;

/** One rose centred on 0,0, about 76 units wide. lite = only the inner
 *  petals, for small sizes where the full drawing would be too busy. */
function RoseG({ uid, tone, shape = 0, rot = 0, anim = "", at = 0, lite = false, light = false }: { uid: string; tone: Tone; shape?: number; rot?: number; anim?: Anim; at?: number; lite?: boolean; light?: boolean }) {
  const arcs = lite ? ROSE_INK[shape].slice(0, 6) : ROSE_INK[shape];
  return (
    <g transform={rot ? `rotate(${rot})` : undefined}>
      <g transform={lite ? "scale(0.62)" : undefined}>
        <g className={cls(anim, "rosa-wash")} style={delay(at)}>
          <path d={WASH_OUT[shape]} fill={`url(#${uid}-${tone}-o)`} stroke={TONES[tone][1]} strokeOpacity={0.25} strokeWidth={0.8} />
          <path d={WASH_IN[shape]} transform="translate(-3 -4)" fill={`url(#${uid}-${tone}-i)`} />
        </g>
      </g>
      {arcs.map((d, i) => (
        <path
          key={i}
          d={d}
          pathLength={1}
          className={cls(anim, "rosa-ink")}
          style={delay(at + 250 + i * 70)}
          fill="none"
          stroke={light ? "#FFF1F3" : TONES[tone][2]}
          strokeOpacity={light ? 0.9 : 0.85}
          strokeWidth={lite ? 0.9 : 1.15}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </g>
  );
}

function LeafG({ uid, s = 1 }: { uid: string; s?: number }) {
  return (
    <g transform={`scale(${s})`}>
      <path d={LEAF_D} fill={`url(#${uid}-leaf)`} />
      <path d={LEAF_VEINS} fill="none" stroke="#3F5A3A" strokeOpacity={0.45} strokeWidth={0.7} />
    </g>
  );
}

function BudG({ uid, tone }: { uid: string; tone: Tone }) {
  return (
    <g>
      <path d={BUD_D} fill={`url(#${uid}-${tone}-o)`} />
      <path d="M0 -13 C5 -9 6 -1 1 4 M-2 -6 C-5 -3 -5 2 -2 5" fill="none" stroke={TONES[tone][2]} strokeOpacity={0.7} strokeWidth={0.9} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <path d="M0 6 C-6 3 -9 -2 -9 -7 M0 6 C6 3 9 -2 9 -7 M0 6 L0 16" fill="none" stroke={LEAF} strokeWidth={1.2} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </g>
  );
}

type RoseItem = { k: "r"; x: number; y: number; s: number; tone: Tone; rot?: number; shape?: number };
type LeafItem = { k: "l"; x: number; y: number; s?: number; rot: number };
type BudItem = { k: "b"; x: number; y: number; s?: number; rot: number; tone: Tone };
type SprayItem = RoseItem | LeafItem | BudItem;

/** Leaves, buds and roses (and an optional stem) in one SVG.
 *  anim "load": they open on page load; "scroll": when the nearest
 *  data-reveal ancestor scrolls into view. light: ink for a dark ground. */
function Spray({ items, box, stem, anim = "", light = false, className, style }: { items: SprayItem[]; box: string; stem?: string; anim?: Anim; light?: boolean; className?: string; style?: CSSProperties }) {
  const uid = "r" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const leaves = items.filter((i): i is LeafItem => i.k === "l");
  const buds = items.filter((i): i is BudItem => i.k === "b");
  const roses = items.filter((i): i is RoseItem => i.k === "r");
  return (
    <svg viewBox={box} className={className} style={{ overflow: "visible", ...style }} aria-hidden>
      <RoseDefs uid={uid} />
      {stem && <path d={stem} pathLength={1} className={anim === "scroll" ? "rosa-draw" : undefined} fill="none" stroke={light ? "#A9C29B" : LEAF} strokeWidth={1.4} strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
      {leaves.map((l, i) => (
        <g key={`l${i}`} transform={`translate(${l.x} ${l.y}) rotate(${l.rot})`}>
          <g className={cls(anim, "rosa-grow")} style={delay(200 + i * 60)}>
            <LeafG uid={uid} s={l.s} />
          </g>
        </g>
      ))}
      {buds.map((b, i) => (
        <g key={`b${i}`} transform={`translate(${b.x} ${b.y}) rotate(${b.rot}) scale(${b.s ?? 1})`}>
          <g className={cls(anim, "rosa-wash")} style={delay(500 + i * 120)}>
            <BudG uid={uid} tone={b.tone} />
          </g>
        </g>
      ))}
      {roses.map((r, i) => (
        <g key={`r${i}`} transform={`translate(${r.x} ${r.y}) scale(${r.s})`}>
          <RoseG uid={uid} tone={r.tone} shape={r.shape ?? i % 2} rot={r.rot} anim={anim} at={300 + i * 220} light={light} />
        </g>
      ))}
    </svg>
  );
}

/** A small rose for markers and buttons. */
function MiniRose({ size = 18, tone = "rose", className, style }: { size?: number; tone?: Tone; className?: string; style?: CSSProperties }) {
  const uid = "m" + useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg viewBox="-26 -26 52 52" width={size} height={size} aria-hidden className={`inline-block shrink-0 ${className ?? ""}`} style={{ overflow: "visible", ...style }}>
      <RoseDefs uid={uid} />
      <RoseG uid={uid} tone={tone} lite />
    </svg>
  );
}

/* compositions */

/** A rose garland between sections. */
const GARLAND_STEM = "M6 62 C70 30 120 78 200 52 S330 22 394 58";
const GARLAND: SprayItem[] = [
  { k: "l", x: 53, y: 50, rot: -62, s: 0.66 },
  { k: "l", x: 150, y: 66, rot: 40, s: 0.66 },
  { k: "l", x: 252, y: 36, rot: -138, s: 0.64 },
  { k: "l", x: 345, y: 34, rot: 52, s: 0.66 },
  { k: "l", x: 200, y: 52, rot: -160, s: 0.85 },
  { k: "l", x: 200, y: 52, rot: 18, s: 0.85 },
  { k: "b", x: 22, y: 50, rot: -64, s: 0.8, tone: "blush" },
  { k: "b", x: 380, y: 44, rot: 58, s: 0.8, tone: "rose" },
  { k: "r", x: 200, y: 50, s: 0.6, tone: "rose" },
  { k: "r", x: 100, y: 55, s: 0.38, tone: "blush", rot: 40 },
  { k: "r", x: 300, y: 32, s: 0.4, tone: "wine", rot: -30 },
];

/** A bouquet laid along the edge of a card or a photo: three roses on a
 *  stem that runs out to a bud at each end. */
const BOUQUET_STEM = "M-112 12 C-80 -2 -40 10 0 4 C40 -2 80 12 112 2";
const BOUQUET: SprayItem[] = [
  { k: "l", x: 0, y: 4, rot: 188, s: 1.3 },
  { k: "l", x: 0, y: 4, rot: -8, s: 1.3 },
  { k: "l", x: -8, y: 8, rot: 148, s: 1 },
  { k: "l", x: 8, y: 8, rot: 32, s: 1 },
  { k: "l", x: -4, y: -6, rot: -138, s: 0.85 },
  { k: "l", x: 4, y: -6, rot: -42, s: 0.85 },
  { k: "l", x: -88, y: 6, rot: -150, s: 0.55 },
  { k: "l", x: -92, y: 8, rot: 140, s: 0.5 },
  { k: "l", x: 88, y: 6, rot: -30, s: 0.55 },
  { k: "l", x: 92, y: 6, rot: 40, s: 0.5 },
  { k: "b", x: -114, y: 10, rot: -100, s: 0.9, tone: "blush" },
  { k: "b", x: 114, y: 2, rot: 100, s: 0.9, tone: "rose" },
  { k: "r", x: 0, y: 0, s: 0.8, tone: "rose" },
  { k: "r", x: -64, y: 8, s: 0.54, tone: "blush", rot: 30 },
  { k: "r", x: 64, y: 6, s: 0.56, tone: "wine", rot: -20 },
];

/** One rose between two pairs of leaves. */
const SPRIG: SprayItem[] = [
  { k: "l", x: 0, y: 2, rot: 192, s: 1 },
  { k: "l", x: 0, y: 2, rot: -12, s: 1 },
  { k: "l", x: 0, y: 6, rot: 150, s: 0.7 },
  { k: "l", x: 0, y: 6, rot: 30, s: 0.7 },
  { k: "r", x: 0, y: 0, s: 0.5, tone: "rose" },
];

/* ─── Pieces ───────────────────────────────────────────────────────────── */

function Head({ label, title }: { label?: string; title?: string }) {
  return (
    <div className="mb-9 text-center">
      <div {...rv("fade")} className="flex items-center justify-center gap-3" style={{ ...cap, color: DEEP }}>
        <span className="h-px w-8" style={{ background: ROSE, opacity: 0.5 }} />
        {label ? (
          <>
            <MiniRose size={20} tone="rose" />
            {label}
            <MiniRose size={20} tone="rose" />
          </>
        ) : (
          <Spray items={SPRIG} box="-60 -26 120 52" anim="scroll" className="block w-24" />
        )}
        <span className="h-px w-8" style={{ background: ROSE, opacity: 0.5 }} />
      </div>
      {title && <RevealWords as="h2" text={title} className="mt-4 block" style={{ ...italic, fontSize: fitFont(title, "38px", EM.playfairItalic), lineHeight: 1.12, color: WINE }} />}
    </div>
  );
}

function Vine({ flip = false, light = false }: { flip?: boolean; light?: boolean }) {
  return (
    <div {...rv("fade")} data-rv-side="none" className="px-6 py-3">
      <Spray items={GARLAND} stem={GARLAND_STEM} box="0 10 400 90" anim="scroll" light={light} className="mx-auto block w-full max-w-[380px]" style={flip ? { transform: "scaleX(-1)" } : undefined} />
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
          <h1 className="relative mt-4 hero-in" style={{ ...italic, fontSize: fitFont(inv.names, "clamp(44px, 13vw, 62px)", EM.playfairItalic), lineHeight: 1.02, color: WINE, ["--d" as string]: "250ms" }}>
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

      {/* ─── DATE: a card under a bouquet ─── */}
      {inv.date && (
        <section id={S.date} className="px-6 py-14 text-center">
          <Head label={t.date} title={t.save} />
          <div {...rv("zoom")} data-rv-side="none" className="relative mx-auto mt-16 max-w-[360px]">
            <div className="rounded-[28px] px-5 pt-16 pb-9" style={{ background: "#fff", border: `1px solid ${LINE}`, boxShadow: "0 30px 60px -40px rgba(94,21,48,0.55)" }}>
              <p style={{ ...cap, fontSize: 12, color: DEEP }}>{inv.month}</p>
              <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <p className="py-2.5" style={{ ...cap, fontSize: 10.5, letterSpacing: "0.18em", color: INK, borderTop: `1px solid ${PETAL}`, borderBottom: `1px solid ${PETAL}` }}>{inv.weekday}</p>
                <p style={{ fontFamily: DISPLAY, fontWeight: 400, fontSize: 92, lineHeight: 1, color: WINE, ...lining }}>{pad2(inv.date.day)}</p>
                <p className="py-2.5" style={{ ...cap, fontSize: 10.5, letterSpacing: "0.18em", color: INK, borderTop: `1px solid ${PETAL}`, borderBottom: `1px solid ${PETAL}`, ...lining }}>{inv.date.time ?? inv.date.year}</p>
              </div>
              {inv.date.time && <p className="mt-4" style={{ ...italic, fontSize: 24, color: MUTED, ...lining }}>{inv.date.year}</p>}
            </div>
            <div className="pointer-events-none absolute left-1/2 top-0 w-[92%] -translate-x-1/2 -translate-y-[52%]">
              <Spray items={BOUQUET} stem={BOUQUET_STEM} box="-130 -46 260 92" anim="scroll" className="block w-full" />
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
                        <div key={i} className="flex aspect-square flex-col items-center justify-center" style={{ background: i % 2 ? "#fff" : SOFT, border: `1px solid ${LINE}`, borderRadius: 18 }}>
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
        </section>
      )}

      {/* ─── PROGRAM: roses along a stem ─── */}
      {inv.has.program && (
        <section id={S.program} className="px-6 py-16" style={{ background: SOFT }}>
          <Head label={t.program} title={t.programFull} />
          <ol className="relative mx-auto max-w-[370px]">
            <span aria-hidden className="absolute bottom-6 left-[21px] top-6 w-[2px] rounded-full" style={{ background: `linear-gradient(${LEAF}, ${ROSE})`, opacity: 0.45 }} />
            {inv.program.map((p, i) => (
              <li key={i} {...rv("rise", i * 90)} className="relative flex items-center gap-4 py-2.5">
                <span className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center">
                  <MiniRose size={40} tone={TONE_CYCLE[i % 3]} />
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
              <img src={inv.venuePhoto} alt="" loading="lazy" className="block w-full rounded-[24px] object-cover" style={{ boxShadow: "0 28px 50px -32px rgba(94,21,48,0.6)" }} />
              <div className="pointer-events-none absolute bottom-0 left-1/2 w-[96%] -translate-x-1/2 translate-y-[48%]">
                <Spray items={BOUQUET} stem={BOUQUET_STEM} box="-130 -46 260 92" anim="scroll" className="block w-full" />
              </div>
            </div>
          )}
          {inv.venueAddress && (
            <p {...rv("rise")} className={`mx-auto max-w-[340px] text-[16.5px] leading-relaxed ${inv.venuePhoto ? "mt-20" : "mt-2"}`} style={{ color: INK }}>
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
                  <div className="overflow-hidden rounded-[22px]" style={{ aspectRatio: "3 / 4", boxShadow: "0 24px 44px -28px rgba(94,21,48,0.6)" }}>
                    {p.photo ? <img src={p.photo} alt={p.name} loading="lazy" className="h-full w-full object-cover" /> : <div className="h-full w-full" style={{ background: PETAL }} />}
                  </div>
                  <figcaption className="mt-4">
                    <p style={{ ...italic, fontSize: fitFont(p.name, "23px", EM.playfairItalic, 64, 2), lineHeight: 1.15, color: WINE }}>{p.name}</p>
                    {p.link && (
                      <a href={p.link} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-[12.5px] font-medium" style={{ color: ROSE }}>
                        {p.handle}
                      </a>
                    )}
                  </figcaption>
                </figure>
              ))}
              {inv.couple.length === 2 && (
                <div {...rv("zoom", 200)} data-rv-side="none" className="pointer-events-none absolute left-1/2 top-[64%] z-10 w-28 -translate-x-1/2">
                  <Spray items={SPRIG} box="-60 -26 120 52" anim="scroll" className="block w-full" />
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
                  <button type="button" onClick={() => setView(i)} className="block w-full overflow-hidden" style={{ borderRadius: wide ? 24 : 20 }}>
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
          <div className="pointer-events-none absolute left-1/2 top-0 w-36 -translate-x-1/2 -translate-y-1/2">
            <Spray items={SPRIG} box="-60 -26 120 52" anim="scroll" className="block w-full" />
          </div>
          {rsvp.done ? (
            <div className="py-3 text-center">
              <Spray items={[{ k: "r", x: 0, y: 0, s: 1, tone: "rose" }]} box="-42 -42 84 84" anim="load" className="mx-auto block w-24" />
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
        <Vine light />
        <div className="relative px-6 pt-4">
          <p style={{ ...cap, color: "#F2A7B4" }}>{t.withLove}</p>
          <p className="mt-3" style={{ ...italic, fontSize: fitFont(inv.names, "44px", EM.playfairItalic), lineHeight: 1.08 }}>{inv.coupleLine}</p>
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
