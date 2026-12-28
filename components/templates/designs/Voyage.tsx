"use client";

/**
 * Voyage — үйлену той as a journey for two. White boarding-pass cards with a
 * gold glitter band, a dashed flight path that loops into a heart and ends in
 * a little plane, sprays of gold dust, a postage stamp with the date, a ticket
 * with real boarding-pass fields, a tear line and a barcode, and the day ringed
 * by a gold brush heart. Names in Bad Script (the "&" in Great Vibes), the
 * rest in Cormorant small caps. Kazakh and Mongolian.
 */
import { useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Wedding } from "@/lib/supabase";
import FloatingMusic from "../FloatingMusic";
import Lightbox from "../Lightbox";
import { rv } from "../motion";
import { buildInvite, pad2, SECTION_IDS as S, WEEK_SHORT, type Lang } from "../kit/data";
import { useRsvp, useWishes, WISH_MAX } from "../kit/guests";
import { LiveCountdown, StaticCss } from "../kit/static";
import { HeroPhoto, softBottom } from "../kit/hero";
import { FooterNote } from "../kit/footer";
import { EM, fitFont } from "../kit/fit";
import { burstConfetti, CanvasFx } from "../kit/canvas";
import { PaymentLock, TopDock } from "../kit/nav";

const PAGE = "#FAF8F3";
const CARD = "#FFFFFF";
const INK = "#1F1B16";
const MUTED = "#6B6255";
const GOLD = "#C8A75E";
const GOLD_LIGHT = "#EADBA9";
const GOLD_TEXT = "#8C6B23"; // gold dark enough for small text on white
const LINE = "rgba(200,167,94,0.38)";
const OFF = "#DCD3C2";
const STAMP = "#F6EEDA";

/** Small seeded random numbers, the same on the server and in the browser. */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A tile of randomly scattered glitter specks (SVG), repeated over the gold. */
const GLITTER = (() => {
  const r = seeded(2025);
  const cols = ["#FFFFFF", "#FFFFFF", "#FFF6D8", "#F3DE9C", "#B48C34", "#8A6A22"];
  let dots = "";
  for (let i = 0; i < 360; i++) {
    const c = cols[Math.floor(r() * cols.length)];
    dots += `<circle cx='${r1(r() * 160)}' cy='${r1(r() * 80)}' r='${r1(0.3 + Math.pow(r(), 3) * 1.5)}' fill='${c}' fill-opacity='${r1(0.35 + r() * 0.6)}'/>`;
  }
  // a few four-point sparkles
  for (let i = 0; i < 6; i++) {
    const x = r1(8 + r() * 144);
    const y = r1(6 + r() * 68);
    const k = r1(2.5 + r() * 2.5);
    dots += `<path d='M${x} ${r1(y - k)} L${r1(x + k * 0.22)} ${r1(y - k * 0.22)} L${r1(x + k)} ${y} L${r1(x + k * 0.22)} ${r1(y + k * 0.22)} L${x} ${r1(y + k)} L${r1(x - k * 0.22)} ${r1(y + k * 0.22)} L${r1(x - k)} ${y} L${r1(x - k * 0.22)} ${r1(y - k * 0.22)}Z' fill='#FFFFFF' fill-opacity='0.9'/>`;
  }
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='160' height='80'>${dots}</svg>`)}")`;
})();

const SCRIPT = "'Bad Script', cursive";
const AMP = "'Great Vibes', 'Bad Script', cursive"; // only for the "&"
const CAPS = "'Cormorant SC', 'Cormorant Garamond', Georgia, serif";
const SERIF = "'Cormorant Garamond', Georgia, serif";
const FONTS =
  "@import url('https://fonts.googleapis.com/css2?family=Bad+Script&family=Great+Vibes&family=Cormorant+SC:wght@500;600;700&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&display=swap');" +
  // glitter band: scattered specks over a gold gradient, a slow shine passing
  `.voy-glitter { position: relative; overflow: hidden; background: ${GLITTER} 0 0 / 160px 80px, linear-gradient(100deg, #CDB26A 0%, #E6D49B 22%, #C2A157 46%, #E3CF92 70%, #C6A860 100%); }` +
  // buttons: deeper gold, so white text reads well
  ".voy-btn { position: relative; overflow: hidden; background: linear-gradient(135deg, #B8933F 0%, #9A7629 55%, #85651F 100%); }" +
  ".voy-glitter::after, .voy-btn::after { content: ''; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(105deg, transparent 38%, rgba(255,255,255,0.6) 50%, transparent 62%); background-size: 280% 100%; animation: voy-shine 6s ease-in-out infinite; }" +
  "@keyframes voy-shine { 0%, 45% { background-position: 120% 0; } 100% { background-position: -40% 0; } }" +
  // dashed flight path drawn through a mask, the plane landing at its end
  "@keyframes voy-draw { from { stroke-dashoffset: 1.1; } }" +
  ".voy-draw-in { stroke-dasharray: 1 1.2; animation: voy-draw 2.4s cubic-bezier(0.45, 0, 0.2, 1) var(--dd, 0ms) both; }" +
  ".voy-draw { stroke-dasharray: 1 1.2; transition: stroke-dashoffset 1.8s cubic-bezier(0.45, 0, 0.2, 1) var(--dd, 0ms); }" +
  "[data-reveal]:not([data-shown]) .voy-draw { stroke-dashoffset: 1.1; }" +
  "@keyframes voy-land { from { opacity: 0; transform: translate(-18px, 10px) scale(0.5); } }" +
  ".voy-land { transform-box: fill-box; transform-origin: center; animation: voy-land 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) var(--dd, 0ms) both; }" +
  "@keyframes voy-tw { 50% { opacity: 0.2; } }" +
  ".voy-tw { animation: voy-tw 2.8s ease-in-out var(--tw, 0s) infinite; }" +
  "@media (prefers-reduced-motion: reduce) { .voy-glitter::after, .voy-btn::after, .voy-draw-in, .voy-draw, .voy-land, .voy-tw { animation: none !important; transition: none !important; stroke-dashoffset: 0 !important; } }";

/** Labels the shared texts don't have. */
const WORDS: Record<Lang, { passenger: string; guest: string; flight: string; day: string; time: string; weekday: string; to: string; happiness: string }> = {
  kk: { passenger: "Жолаушы", guest: "Құрметті қонақ", flight: "Рейс", day: "Күні", time: "Уақыты", weekday: "Апта күні", to: "Бағыты", happiness: "Бақыт" },
  mn: { passenger: "Зорчигч", guest: "Хүндэт зочин", flight: "Нислэг", day: "Огноо", time: "Цаг", weekday: "Гараг", to: "Чиглэл", happiness: "Аз жаргал" },
};

const nums: CSSProperties = { fontVariantNumeric: "lining-nums tabular-nums" };
const caps: CSSProperties = { fontFamily: CAPS, fontWeight: 600, letterSpacing: "0.16em" };
const label: CSSProperties = { fontFamily: CAPS, fontSize: 12.5, fontWeight: 700, letterSpacing: "0.2em", color: GOLD_TEXT };
const cardShadow = "0 26px 54px -32px rgba(70,52,20,0.45), 0 2px 10px rgba(70,52,20,0.06)";

/** Material "flight" icon (Apache-2.0), nose up, in a 24×24 box. */
const PLANE = "M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z";
const HEART = "M20 35 C9 26 3 18 6 11 C9 4 18 3 20 11 C22 3 31 4 34 11 C37 18 31 26 20 35Z";
const PIN = "M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7Z";

/** A spray of gold dust along a soft wave (decorative band). */
function GoldSpray({ seed = 7, count = 170, className = "" }: { seed?: number; count?: number; className?: string }) {
  const dots = useMemo(() => {
    const r = seeded(seed);
    const cols = ["#8C6A1F", "#B8902F", "#D4AF4F", "#E9CF7A", "#F3E0A0"];
    return Array.from({ length: count }, (_, i) => {
      const x = r() * 400;
      const spread = 6 + 22 * Math.pow(1 - Math.abs(x - 200) / 200, 0.7);
      const y = 50 + 14 * Math.sin((x / 400) * Math.PI * 2 + seed) + (r() + r() + r() - 1.5) * spread;
      return { x: r1(x), y: r1(y), s: r1(0.5 + Math.pow(r(), 2.4) * 2.6), c: cols[Math.floor(r() * cols.length)], tw: i % 6 === 0 ? r1(r() * 2.8) : null };
    });
  }, [seed, count]);
  return (
    <svg aria-hidden viewBox="0 0 400 100" className={`block h-auto w-full ${className}`}>
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={d.s} fill={d.c} className={d.tw !== null ? "voy-tw" : undefined} style={d.tw !== null ? ({ ["--tw" as string]: `${d.tw}s` } as CSSProperties) : undefined} />
      ))}
    </svg>
  );
}

function Plane({ size = 20, color = "#FFFFFF", turn = 90, className = "" }: { size?: number; color?: string; turn?: number; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" width={size} height={size} className={`shrink-0 ${className}`} style={{ rotate: `${turn}deg` }}>
      <path d={PLANE} fill={color} />
    </svg>
  );
}

/** A postage stamp with perforated edges, the date and a heart. */
function Stamp({ day, className = "", style }: { day: string; className?: string; style?: CSSProperties }) {
  const holes: [number, number][] = [];
  for (let x = 4; x <= 60; x += 8) holes.push([x, 0], [x, 76]);
  for (let y = 4; y <= 72; y += 8) holes.push([0, y], [64, y]);
  return (
    <svg aria-hidden viewBox="0 0 64 76" width={58} height={69} className={className} style={{ filter: "drop-shadow(0 4px 6px rgba(70,52,20,0.18))", ...style }}>
      <rect x={0} y={0} width={64} height={76} fill={STAMP} />
      {holes.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={2.5} fill={CARD} />
      ))}
      <rect x={6} y={6} width={52} height={64} fill="none" stroke={GOLD} strokeWidth={0.8} />
      <g transform="translate(12 12) scale(1)">
        <path d={HEART} fill="none" stroke={GOLD} strokeWidth={1.4} />
      </g>
      <g transform="translate(36 14) rotate(40) scale(0.62)">
        <path d={PLANE} fill={GOLD_TEXT} />
      </g>
      <text x={32} y={60} textAnchor="middle" fontFamily={CAPS} fontSize={9.5} fontWeight={700} letterSpacing={1} fill={GOLD_TEXT}>
        {day}
      </text>
    </svg>
  );
}

/** A white card with the glitter band on top. */
function Pass({ children, className = "", stamp, reveal = true }: { children: ReactNode; className?: string; stamp?: string; reveal?: boolean }) {
  return (
    <div {...(reveal ? rv("rise") : {})} className={`relative ${className}`}>
      <div className="overflow-hidden rounded-[28px]" style={{ background: CARD, boxShadow: cardShadow }}>
        <div className="voy-glitter flex h-[52px] items-center gap-3 px-5">
          <Plane size={22} turn={60} className="relative z-[1]" />
          <span className="relative z-[1]" style={{ ...caps, fontSize: 17, letterSpacing: "0.2em", color: "#FFFFFF", textShadow: "0 1px 3px rgba(110,80,20,0.55)" }}>
            BOARDING PASS
          </span>
        </div>
        {children}
      </div>
      {stamp && <Stamp day={stamp} className="absolute -top-3 right-4" style={{ rotate: "9deg" }} />}
    </div>
  );
}

/** The dashed flight path: in from the left, round a heart, off to a plane. */
const FLIGHT = "M-6 116 C50 120 96 110 136 92 C110 76 80 58 88 34 C95 14 124 14 136 34 C148 14 177 14 184 34 C192 58 162 76 136 92 C180 110 226 108 266 88";
function FlightHeart({ onLoad = false, delay = 0 }: { onLoad?: boolean; delay?: number }) {
  const dd = { ["--dd" as string]: `${delay}ms` } as CSSProperties;
  return (
    <svg aria-hidden viewBox="0 0 300 130" className="mx-auto block h-auto w-full max-w-[300px] overflow-visible">
      <defs>
        <mask id={onLoad ? "voy-fl-a" : "voy-fl-b"} maskUnits="userSpaceOnUse" x={-10} y={0} width={320} height={130}>
          <path d={FLIGHT} pathLength={1} className={onLoad ? "voy-draw-in" : "voy-draw"} style={dd} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
        </mask>
      </defs>
      <path d={FLIGHT} mask={`url(#${onLoad ? "voy-fl-a" : "voy-fl-b"})`} fill="none" stroke={GOLD} strokeWidth={1.6} strokeLinecap="round" strokeDasharray="7 6" />
      <g className="voy-land" style={{ ["--dd" as string]: `${delay + 2000}ms` } as CSSProperties}>
        <g transform="translate(266 88) rotate(62) translate(-16 -16) scale(1.34)">
          <path d={PLANE} fill={GOLD} />
        </g>
      </g>
    </svg>
  );
}

/** Script heading with a short gold rule. */
function Head({ title, kicker }: { title: string; kicker?: string }) {
  return (
    <div className="mb-8 px-6 text-center">
      {kicker && <p {...rv("fade")} style={label}>{kicker}</p>}
      <h2 {...rv("blur", 80)} style={{ fontFamily: SCRIPT, fontSize: fitFont(title, "clamp(34px, 10vw, 42px)", EM.badScript + 0.04), lineHeight: 1.2, color: INK, marginTop: kicker ? 6 : 0 }}>
        {title}
      </h2>
    </div>
  );
}

function GoldButton({ href, children, external }: { href: string; children: ReactNode; external?: boolean }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="voy-btn inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 transition-transform active:scale-[0.97]"
      style={{ boxShadow: "0 14px 26px -14px rgba(140,107,35,0.8)" }}
    >
      <span className="relative z-[1] inline-flex items-center gap-2" style={{ ...caps, fontSize: 15, color: "#FFFFFF", textShadow: "0 1px 2px rgba(120,88,24,0.5)" }}>{children}</span>
    </a>
  );
}

/** Thin barcode drawn from the names, so every couple gets their own. */
function Barcode({ text }: { text: string }) {
  const bars: { x: number; w: number }[] = [];
  let x = 0;
  const codes = Array.from(text || "voyage").map((c) => c.codePointAt(0) || 0);
  for (let i = 0; x < 230; i++) {
    const c = codes[i % codes.length] + i * 7;
    const w = 1 + (c % 3);
    bars.push({ x, w });
    x += w + 1 + ((c >> 2) % 3);
  }
  return (
    <svg aria-hidden viewBox="0 0 230 34" className="mx-auto block h-9 w-[230px] max-w-full" preserveAspectRatio="none">
      {bars.map((b, i) => (
        <rect key={i} x={b.x} y={0} width={b.w} height={34} fill={INK} />
      ))}
    </svg>
  );
}

/** The seven days of the wedding week, the day ringed by a gold heart. */
function WeekStrip({ year, month, day, lang }: { year: number; month: number; day: number; lang: Lang }) {
  const idx = (new Date(Date.UTC(year, month, day)).getUTCDay() + 6) % 7;
  const days = Array.from({ length: 7 }, (_, k) => {
    const d = new Date(Date.UTC(year, month, day - idx + k));
    return { n: d.getUTCDate(), same: d.getUTCMonth() === month };
  });
  return (
    <div className="grid grid-cols-7">
      {WEEK_SHORT[lang].map((w, k) => (
        <span key={w} className="pb-2 text-center" style={{ fontFamily: CAPS, fontSize: 12.5, fontWeight: 700, letterSpacing: "0.08em", color: k === idx ? GOLD_TEXT : MUTED, borderBottom: `1px solid ${LINE}` }}>
          {w}
        </span>
      ))}
      {days.map((d, k) => {
        const on = k === idx;
        return (
          <span key={k} className="relative flex h-14 items-center justify-center" style={{ ...nums, fontFamily: SERIF, fontSize: on ? 26 : 20, fontWeight: on ? 600 : 500, color: on ? INK : d.same ? MUTED : "rgba(107,98,85,0.4)" }}>
            {on && (
              <svg aria-hidden viewBox="0 0 40 38" className="absolute left-1/2 top-1/2 h-[60px] w-[62px] -translate-x-1/2 -translate-y-1/2 overflow-visible">
                <path d={HEART} pathLength={1} className="voy-draw" style={{ ["--dd" as string]: "300ms" } as CSSProperties} fill="none" stroke={GOLD} strokeWidth={1.7} strokeLinecap="round" />
                <path d={HEART} pathLength={1} className="voy-draw" style={{ ["--dd" as string]: "500ms" } as CSSProperties} transform="translate(0.7 0.5) rotate(-3 20 20)" fill="none" stroke={GOLD_LIGHT} strokeWidth={1.2} strokeLinecap="round" />
              </svg>
            )}
            <span className="relative">{d.n}</span>
          </span>
        );
      })}
    </div>
  );
}

function Field({ name, value, wide = false }: { name: string; value: string; wide?: boolean }) {
  return (
    <div className={wide ? "col-span-2" : ""}>
      <p style={{ ...label, fontSize: 11 }}>{name}</p>
      <p className="mt-0.5" style={{ ...nums, fontFamily: CAPS, fontSize: 19, fontWeight: 700, letterSpacing: "0.06em", color: INK, lineHeight: 1.25 }}>{value}</p>
    </div>
  );
}

export default function Voyage({ wedding, defaultLang = "kk" }: { wedding: Wedding; defaultLang?: Lang }) {
  // The language is chosen on the opening screen (WeddingLanguageGate).
  const inv = buildInvite(wedding, defaultLang, "man");
  const t = inv.t;
  const w = WORDS[inv.lang];
  const [view, setView] = useState<number | null>(null);
  const [slide, setSlide] = useState(0);
  const rsvpBox = useRef<HTMLDivElement>(null);
  const rsvp = useRsvp(inv.id, inv.lang, inv.kind, () => burstConfetti([GOLD, GOLD_LIGHT, "#FFFFFF", GOLD_TEXT], rsvpBox.current));
  const wishes = useWishes(inv.id, inv.lang, inv.kind);
  const [showAll, setShowAll] = useState(false);
  const dust = ["#E9CF7A", "#D4AF4F", "#F5E6B8", "#B8902F"];
  const stampDay = inv.date ? `${pad2(inv.date.day)}.${pad2(inv.date.month + 1)}` : "♥";
  const flight = `${inv.names.map((n) => n.charAt(0).toUpperCase()).join("")} ${inv.date ? `${pad2(inv.date.day)}${pad2(inv.date.month + 1)}` : "2026"}`;
  const field: CSSProperties = { fontFamily: SERIF, fontSize: 19, fontWeight: 500, color: INK, background: CARD, border: `1px solid ${LINE}` };

  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ background: PAGE, color: INK, fontFamily: SERIF }}>
      <StaticCss css={FONTS} />
      {inv.locked && <PaymentLock text={t.locked} font={CAPS} />}
      <FloatingMusic src={inv.song} color="#FFFFFF" background={GOLD_TEXT} />
      <TopDock items={inv.sections} theme={{ background: "rgba(255,255,255,0.86)", color: MUTED, activeBackground: GOLD_TEXT, activeColor: "#FFFFFF", border: "rgba(255,255,255,0.95)", font: CAPS, shadow: "0 10px 26px -16px rgba(70,52,20,0.5)" }} />

      {/* ─── HERO: big photo, then the first boarding pass with the names ─── */}
      <header id={S.hero} className="relative overflow-hidden pb-12">
        <CanvasFx kind="dust" colors={dust} density={0.9} style={softBottom} />
        <HeroPhoto src={inv.mainPhoto} fallback={GOLD_LIGHT} fade fadeHeight={32} />
        <div className="relative -mt-24 px-4 hero-in" style={{ ["--d" as string]: "150ms" }}>
          <Pass reveal={false} stamp={stampDay}>
            <div className="relative px-5 pt-5 pb-9 text-center" style={{ background: "radial-gradient(70% 45% at 30% 28%, rgba(234,219,169,0.38), transparent 70%), radial-gradient(60% 40% at 78% 72%, rgba(234,219,169,0.32), transparent 70%)" }}>
              <FlightHeart onLoad delay={500} />
              <h1 className="-mt-2" style={{ fontFamily: SCRIPT, fontSize: fitFont(inv.names, "clamp(44px, 13vw, 58px)", EM.badScript + 0.06, 72), lineHeight: 1.1, color: INK }}>
                <span className="block">{inv.names[0]}</span>
                {inv.names[1] && (
                  <>
                    <span className="block" style={{ fontFamily: AMP, fontSize: "1.15em", lineHeight: 0.9, color: GOLD }}>&amp;</span>
                    <span className="block">{inv.names[1]}</span>
                  </>
                )}
              </h1>
              {inv.date && (
                <p className="mt-6 flex items-center justify-center gap-3" style={{ ...caps, ...nums, fontSize: 17, color: INK }}>
                  <span>{inv.dots}</span>
                  {inv.date.time && (
                    <>
                      <Plane size={14} color={GOLD} />
                      <span style={{ color: GOLD_TEXT }}>{inv.date.time}</span>
                    </>
                  )}
                </p>
              )}
            </div>
          </Pass>
        </div>
      </header>

      {/* ─── INVITATION ─── */}
      <section id={S.invite} className="relative px-4 py-10 scroll-mt-20">
        <Pass>
          <div className="px-6 pt-8 pb-9 text-center">
            {inv.invitation.split("\n").map((line, i) => (
              <p key={i} className={i ? "mt-4" : ""} style={{ fontFamily: CAPS, fontSize: 17.5, fontWeight: 600, letterSpacing: "0.07em", lineHeight: 1.7, color: i ? MUTED : INK }}>
                {line}
              </p>
            ))}
            {inv.organizer && (
              <div className="mt-8">
                <p style={label}>{t.hosts}</p>
                <p className="mt-1" style={{ fontFamily: SCRIPT, fontSize: fitFont(inv.organizer, "30px", EM.badScript + 0.04, 72), lineHeight: 1.25, color: GOLD_TEXT }}>{inv.organizer}</p>
              </div>
            )}
          </div>
        </Pass>
      </section>

      {/* ─── DATE: the ticket itself ─── */}
      {inv.date && (
        <section id={S.date} className="relative py-10 scroll-mt-20">
          <Head title={t.date} />
          <div className="px-4">
            <Pass>
              <div className="grid grid-cols-2 gap-x-4 gap-y-5 px-6 pt-6 pb-6">
                <Field name={w.passenger} value={w.guest} />
                <Field name={w.flight} value={flight} />
                <Field name={w.day} value={inv.dots} />
                <Field name={w.time} value={inv.date.time ?? "—"} />
                <Field name={w.weekday} value={inv.weekday} />
                <Field name={w.to} value={w.happiness} />
              </div>
              {/* tear line with a notch on each side */}
              <div aria-hidden className="relative h-6">
                <span className="absolute inset-x-6 top-1/2 border-t-2 border-dashed" style={{ borderColor: LINE }} />
                <span className="absolute -left-3 top-0 h-6 w-6 rounded-full" style={{ background: PAGE }} />
                <span className="absolute -right-3 top-0 h-6 w-6 rounded-full" style={{ background: PAGE }} />
              </div>
              <div {...rv("fade")} className="px-5 pt-5 pb-6">
                <p className="mb-3 text-center" style={{ ...caps, ...nums, fontSize: 15, color: GOLD_TEXT }}>
                  {inv.month} {inv.date.year}
                </p>
                <WeekStrip year={inv.date.year} month={inv.date.month} day={inv.date.day} lang={inv.lang} />
                <div className="mt-6">
                  <Barcode text={inv.coupleLine} />
                </div>
              </div>
            </Pass>
          </div>
          <LiveCountdown date={inv.date?.date}>
            {(cd) => cd && cd.state !== "past" && (
              <div {...rv("rise", 100)} className="mt-6 text-center">
                <GoldSpray seed={11} />
                <p className="-mt-2 px-6" style={{ ...caps, fontSize: 19, letterSpacing: "0.2em", color: INK }}>{cd.state === "today" ? t.today : `${t.countdown}:`}</p>
                {cd.state === "before" && (
                  <div className="mx-auto mt-4 flex max-w-[380px] items-start justify-center px-3" style={nums}>
                    {cd.parts.map((v, i) => (
                      <div key={i} className="flex items-start">
                        {i > 0 && <span className="px-1.5" style={{ fontFamily: SERIF, fontSize: 34, lineHeight: 1.1, color: GOLD }}>:</span>}
                        <div className="flex min-w-[56px] flex-col items-center">
                          <span style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 40, lineHeight: 1.05, color: INK }}>{i ? pad2(v) : v}</span>
                          <span className="mt-1" style={{ fontFamily: CAPS, fontSize: 13, fontWeight: 600, letterSpacing: "0.08em", color: MUTED }}>{t.units[i]}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </LiveCountdown>
        </section>
      )}

      {/* ─── PROGRAM: the itinerary ─── */}
      {inv.has.program && (
        <section id={S.program} className="relative py-12 scroll-mt-20">
          <Head title={t.programFull} />
          <div className="relative mx-auto max-w-[400px] px-6">
            <span aria-hidden className="absolute top-6 bottom-6 border-l-2 border-dashed" style={{ left: "calc(24px + 76px + 15px)", borderColor: GOLD }} />
            {inv.program.map((p, i) => (
              <div key={i} {...rv("rise", i * 80)} className="relative grid grid-cols-[76px_32px_1fr] items-center py-3.5">
                <span className="text-right" style={{ ...nums, fontFamily: SERIF, fontSize: 24, fontWeight: 600, color: INK }}>{p.time || "—"}</span>
                <span className="flex justify-center">
                  {i === 0 ? (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full" style={{ background: PAGE }}>
                      <Plane size={18} color={GOLD} turn={180} />
                    </span>
                  ) : (
                    <span className="block h-2.5 w-2.5 rotate-45" style={{ background: GOLD, boxShadow: `0 0 0 4px ${PAGE}` }} />
                  )}
                </span>
                <span className="pl-1" style={{ fontFamily: CAPS, fontSize: 17, fontWeight: 600, letterSpacing: "0.05em", lineHeight: 1.35, color: INK }}>{p.title}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ─── VENUE: a pass with the photo, then the address ─── */}
      {inv.has.venue && (
        <section id={S.venue} className="relative py-12 scroll-mt-20">
          {inv.venuePhoto && (
            <div className="px-4">
              <Pass>
                <img src={inv.venuePhoto} alt="" loading="lazy" className="block aspect-[4/5] w-full object-cover" />
              </Pass>
            </div>
          )}
          <div className={`text-center ${inv.venuePhoto ? "mt-10" : ""}`}>
            <Head title={t.venueFull} />
            <div {...rv("fade")} className="-mt-3 flex justify-center">
              <svg aria-hidden viewBox="0 0 24 24" width={34} height={34}>
                <path d={PIN} fill={GOLD} />
                <path d="M12 12.6c-1.6-1.2-2.6-2.1-2.6-3.1 0-.8.6-1.4 1.3-1.4.5 0 1 .3 1.3.7.3-.4.8-.7 1.3-.7.7 0 1.3.6 1.3 1.4 0 1-1 1.9-2.6 3.1Z" fill="#FFFFFF" />
              </svg>
            </div>
            {inv.venueAddress && <p {...rv("fade")} className="mt-3 px-8" style={{ fontFamily: CAPS, fontSize: 18, fontWeight: 600, letterSpacing: "0.1em", lineHeight: 1.5, color: INK }}>{inv.venueAddress}</p>}
            {inv.venueName && <p {...rv("fade", 100)} className="mt-2 px-6" style={{ fontFamily: SCRIPT, fontSize: fitFont(inv.venueName, "32px", EM.badScript + 0.04, 48), lineHeight: 1.25, color: GOLD_TEXT }}>{inv.venueName}</p>}
            {inv.location.mapsUrl && (
              <div className="mt-8">
                <GoldButton href={inv.location.mapsUrl} external>{t.route} →</GoldButton>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ─── COUPLE ─── */}
      {inv.has.couple && (
        <section id={S.couple} className="relative py-12 text-center scroll-mt-20">
          <Head title={t.couple} />
          {inv.couple.length > 0 && (
            <div className="mx-auto grid max-w-[420px] grid-cols-2 gap-3 px-4">
              {inv.couple.map((p, i) => (
                <figure key={i} {...rv("rise", i * 140)} className={i ? "mt-10" : ""}>
                  <div className="overflow-hidden rounded-[22px]" style={{ aspectRatio: "3 / 4", boxShadow: cardShadow }}>
                    {p.photo ? <img src={p.photo} alt={p.name} loading="lazy" className="h-full w-full object-cover" /> : <div className="h-full w-full" style={{ background: GOLD_LIGHT }} />}
                  </div>
                  <figcaption className="mt-3">
                    <p style={{ fontFamily: SCRIPT, fontSize: fitFont(p.name, "26px", EM.badScript + 0.04, 64, 2), lineHeight: 1.2, color: INK }}>{p.name}</p>
                    {p.link && (
                      <a href={p.link} target="_blank" rel="noopener noreferrer" className="mt-0.5 inline-block" style={{ fontFamily: CAPS, fontSize: 14, fontWeight: 600, color: GOLD_TEXT }}>
                        {p.handle}
                      </a>
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
          {inv.poem && (
            <blockquote {...rv("rise")} className="mx-auto mt-9 max-w-[360px] px-6 italic" style={{ fontFamily: SERIF, fontSize: 20, lineHeight: 1.65, color: MUTED }}>
              {inv.poem.split("\n").map((l, i) => (
                <span key={i} className="block">{l}</span>
              ))}
            </blockquote>
          )}
        </section>
      )}

      {/* ─── GALLERY: swipe through, one photo at a time ─── */}
      {inv.has.gallery && (
        <section id={S.gallery} className="relative py-12 scroll-mt-20">
          <Head title={t.galleryTitle} />
          <div
            className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-[7%] pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            onScroll={(e) => {
              const el = e.currentTarget;
              const first = el.firstElementChild as HTMLElement | null;
              if (first) setSlide(Math.min(inv.gallery.length - 1, Math.max(0, Math.round(el.scrollLeft / (first.offsetWidth + 12)))));
            }}
          >
            {inv.gallery.map((src, i) => (
              <button key={i} type="button" onClick={() => setView(i)} className="block w-[86%] shrink-0 snap-center overflow-hidden rounded-[24px]" style={{ boxShadow: cardShadow }}>
                <img src={src} alt="" loading="lazy" className="block aspect-[4/5] w-full object-cover" />
              </button>
            ))}
          </div>
          {inv.gallery.length > 1 && (
            <p className="mt-4 text-center" style={{ ...caps, ...nums, fontSize: 15, color: GOLD_TEXT }}>
              {slide + 1} / {inv.gallery.length}
            </p>
          )}
        </section>
      )}

      {/* ─── INFO ─── */}
      {inv.has.info && (
        <section id={S.info} className="relative py-12 scroll-mt-20">
          <Head title={t.infoTitle} />
          <div className="mx-auto max-w-[420px] px-4">
            <div {...rv("rise")} className="rounded-[26px] px-6 py-2" style={{ background: CARD, boxShadow: cardShadow }}>
              {inv.info.map((it, i) => (
                <div key={i} className="py-5 text-center" style={i ? { borderTop: `1px solid ${LINE}` } : undefined}>
                  <p style={label}>{it.title}</p>
                  <p className="mt-1.5" style={{ fontFamily: SERIF, fontSize: 18.5, fontWeight: 500, lineHeight: 1.55, color: INK }}>{it.text}</p>
                </div>
              ))}
            </div>
          </div>
          {inv.tel && (
            <div className="mt-8 text-center">
              <GoldButton href={inv.tel}>☎ {inv.phone}</GoldButton>
            </div>
          )}
        </section>
      )}

      {/* ─── RSVP ─── */}
      <section id={S.rsvp} className="relative py-12 scroll-mt-20">
        <GoldSpray seed={23} />
        <p {...rv("fade")} className="mx-auto -mt-1 max-w-[400px] px-6 text-center" style={{ fontFamily: CAPS, fontSize: 18, fontWeight: 600, letterSpacing: "0.1em", lineHeight: 1.6, color: INK }}>
          {t.rsvpHint}
        </p>
        <div ref={rsvpBox} {...rv("rise")} className="mt-8 px-4">
          <div className="mx-auto max-w-[420px] rounded-[28px] px-6 py-7" style={{ background: CARD, boxShadow: cardShadow }}>
            {rsvp.done ? (
              <div className="py-4 text-center">
                <Plane size={40} color={GOLD} turn={60} className="mx-auto" />
                <p className="mt-3" style={{ fontFamily: SCRIPT, fontSize: 40, lineHeight: 1.2, color: INK }}>{rsvp.t.thanks}</p>
                <p className="mt-1" style={{ fontFamily: SERIF, fontSize: 18, color: MUTED }}>{rsvp.t.received}</p>
                <button type="button" onClick={rsvp.again} className="mt-5" style={label}>{rsvp.t.another}</button>
              </div>
            ) : (
              <>
                <p style={label}>{rsvp.t.question}</p>
                <div role="radiogroup" className="mt-3">
                  {rsvp.t.options.map((o, i) => {
                    const on = rsvp.status === o.value;
                    return (
                      <button
                        key={o.value}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => rsvp.setStatus(o.value)}
                        className="flex w-full items-center gap-4 py-3.5 text-left"
                        style={i ? { borderTop: `1px solid ${LINE}` } : undefined}
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[13px] transition-colors duration-300" style={{ border: `1.5px solid ${GOLD}`, background: on ? GOLD : "transparent", color: "#FFFFFF" }}>{on ? "✓" : ""}</span>
                        <span style={{ fontFamily: CAPS, fontSize: 18, fontWeight: 700, letterSpacing: "0.1em", color: on ? INK : MUTED }}>{o.label}</span>
                      </button>
                    );
                  })}
                </div>
                {rsvp.status && <p className="mt-1 italic" style={{ fontFamily: SERIF, fontSize: 17, color: GOLD_TEXT }}>{rsvp.t.options.find((o) => o.value === rsvp.status)?.desc}</p>}
                <label className="mt-6 block" style={label}>
                  {rsvp.t.name}
                  <input
                    value={rsvp.name}
                    onChange={(e) => rsvp.setName(e.target.value)}
                    placeholder={rsvp.t.namePlaceholder}
                    className="mt-2 block w-full rounded-2xl px-4 py-3 outline-none placeholder:text-[rgba(107,98,85,0.5)]"
                    style={{ ...field, letterSpacing: 0 }}
                  />
                </label>
                {rsvp.error && <p className="mt-3 text-center text-[14px] text-red-700">{rsvp.error}</p>}
                <button
                  type="button"
                  onClick={rsvp.submit}
                  disabled={!rsvp.canSubmit}
                  className={`mt-6 w-full rounded-full py-4 transition-opacity duration-300 ${rsvp.canSubmit || rsvp.loading ? "voy-btn" : ""}`}
                  style={{ background: rsvp.canSubmit || rsvp.loading ? undefined : OFF }}
                >
                  <span className="relative z-[1]" style={{ ...caps, fontSize: 16, color: "#FFFFFF", textShadow: "0 1px 2px rgba(120,88,24,0.45)" }}>{rsvp.loading ? rsvp.t.sending : rsvp.t.send}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ─── WISHES ─── */}
      <section id={S.wishes} className="relative py-12 scroll-mt-20">
        <Head title={t.wishesTitle} />
        <div className="mx-auto max-w-[420px] space-y-3 px-4">
          {wishes.list.length === 0 && (
            <p {...rv("fade")} className="rounded-[22px] px-6 py-7 text-center italic" style={{ fontFamily: SERIF, fontSize: 19, color: MUTED, border: `1px dashed ${GOLD}` }}>
              {wishes.t.empty}
            </p>
          )}
          {(showAll ? wishes.list : wishes.list.slice(0, 4)).map((m, i) => (
            <figure key={m.id} {...rv("rise", Math.min(i, 3) * 70)} className="relative rounded-[22px] px-6 pt-6 pb-5" style={{ background: CARD, boxShadow: cardShadow }}>
              <span aria-hidden className="absolute left-5 top-0" style={{ fontFamily: AMP, fontSize: 50, lineHeight: 1, color: GOLD_LIGHT }}>“</span>
              <p className="relative whitespace-pre-line break-words" style={{ fontFamily: SERIF, fontSize: 19, fontWeight: 500, lineHeight: 1.5, color: INK }}>{m.message}</p>
              <figcaption className="mt-3 flex items-center justify-between gap-3">
                <span style={{ fontFamily: SCRIPT, fontSize: 19, color: GOLD_TEXT }}>{m.sender_name}</span>
                <span className="shrink-0" style={{ fontFamily: CAPS, fontSize: 13, fontWeight: 600, color: MUTED }}>{wishes.date(m.created_at)}</span>
              </figcaption>
            </figure>
          ))}
          {wishes.list.length > 4 && (
            <button type="button" onClick={() => setShowAll((v) => !v)} className="block w-full pt-2 text-center underline underline-offset-4" style={{ ...caps, fontSize: 15, color: GOLD_TEXT }}>
              {showAll ? wishes.t.less : wishes.t.more(wishes.list.length - 4)}
            </button>
          )}
        </div>

        <div {...rv("rise")} className="mx-auto mt-10 max-w-[420px] px-4">
          <input
            value={wishes.name}
            onChange={(e) => wishes.setName(e.target.value)}
            placeholder={wishes.t.namePlaceholder}
            aria-label={wishes.t.name}
            className="w-full rounded-2xl px-4 py-3 outline-none placeholder:text-[rgba(107,98,85,0.55)]"
            style={field}
          />
          <textarea
            value={wishes.text}
            onChange={(e) => wishes.setText(e.target.value)}
            placeholder={wishes.t.messagePlaceholder}
            aria-label={wishes.t.message}
            rows={3}
            maxLength={WISH_MAX}
            className="mt-2.5 w-full resize-none rounded-2xl px-4 py-3 outline-none placeholder:text-[rgba(107,98,85,0.55)]"
            style={field}
          />
          <div className="mt-4 flex items-center justify-between gap-3">
            <span style={{ ...nums, fontFamily: CAPS, fontSize: 14, fontWeight: 600, color: wishes.error ? "#B4232F" : GOLD_TEXT }}>
              {wishes.error || (wishes.sent ? wishes.t.sent : `${wishes.text.length}/${WISH_MAX}`)}
            </span>
            <button
              type="button"
              onClick={wishes.submit}
              disabled={!wishes.canSubmit}
              className={`rounded-full px-7 py-3 ${wishes.canSubmit || wishes.loading ? "voy-btn" : ""}`}
              style={{ background: wishes.canSubmit || wishes.loading ? undefined : OFF }}
            >
              <span className="relative z-[1]" style={{ ...caps, fontSize: 15, color: "#FFFFFF", textShadow: "0 1px 2px rgba(120,88,24,0.45)" }}>{wishes.loading ? wishes.t.sending : wishes.t.send}</span>
            </button>
          </div>
        </div>
      </section>

      {/* ─── FOOTER: the last pass ─── */}
      <footer className="relative overflow-hidden px-4 pt-6 pb-28">
        <CanvasFx kind="dust" colors={dust} density={0.7} />
        <Pass stamp={stampDay}>
          <div className="px-6 pt-9 pb-8 text-center">
            <p style={{ fontFamily: SCRIPT, fontSize: 36, lineHeight: 1.2, color: GOLD_TEXT }}>{inv.organizer ? t.hosts : t.withLove}</p>
            <p className="mt-3" style={{ fontFamily: CAPS, fontSize: fitFont(inv.organizer ?? inv.coupleLine, "22px", 0.62, 80), fontWeight: 700, letterSpacing: "0.12em", lineHeight: 1.4, color: INK }}>{inv.organizer ?? inv.coupleLine}</p>
            <p className="mt-4" style={{ fontFamily: CAPS, fontSize: 17, fontWeight: 600, letterSpacing: "0.12em", color: MUTED }}>{t.footer}</p>
            <FooterNote
              t={t}
              className="mx-auto mt-9 max-w-[320px]"
              theme={{
                color: INK,
                muted: MUTED,
                accent: GOLD,
                line: LINE,
                font: CAPS,
                display: SCRIPT,
                displayStyle: { fontSize: 30, color: INK },
                button: { background: GOLD_TEXT, color: "#FFFFFF", borderRadius: 999 },
              }}
            />
          </div>
        </Pass>
      </footer>

      {view !== null && <Lightbox urls={inv.gallery} index={view} onClose={() => setView(null)} onIndex={setView} closeLabel={t.close} />}
    </div>
  );
}
