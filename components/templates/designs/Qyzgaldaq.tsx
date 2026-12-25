"use client";

/**
 * Қызғалдақ — қыз ұзату, bright and warm like the steppe in spring. Peach
 * paper, tulip red and coral, a deep berry ink and fresh leaf green. Tulips
 * grow up out of the page edges (the hero meadow, the date band, the
 * footer), sway gently, and bud along the programme's stem; coral petals
 * drift down. The bride's name in heavy Alegreya italic with Montserrat for
 * the body. Kazakh only.
 */
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Wedding } from "@/lib/supabase";
import FloatingMusic from "../FloatingMusic";
import Lightbox from "../Lightbox";
import { rv, RevealWords } from "../motion";
import { buildInvite, pad2, SECTION_IDS as S } from "../kit/data";
import { useRsvp, useWishes, WISH_MAX } from "../kit/guests";
import { LiveCountdown, StaticCss } from "../kit/static";
import { HeroPhoto, softBottom } from "../kit/hero";
import { FooterNote } from "../kit/footer";
import { EM, fitFont } from "../kit/fit";
import { burstConfetti, CanvasFx } from "../kit/canvas";
import { PaymentLock, TopDock } from "../kit/nav";

const PEACH = "#FFF4EE";
const PEACH_DEEP = "#FFE6DB";
const WHITE = "#FFFFFF";
const TULIP = "#C93A55";
const CORAL = "#F29C8F";
const BERRY = "#7A1F3D";
const BERRY_DEEP = "#561429";
const LEAF = "#5E8C61";
const INK = "#3B1F27";
const MUTED = "#80596A";
const LINE = "rgba(201,58,85,0.22)";
const OFF = "#E6C9C4";
const NIGHT_TEXT = "#FFF1EA";

const DISPLAY = "'Alegreya', Georgia, serif";
const SANS = "'Montserrat', system-ui, sans-serif";
const FONTS =
  "@import url('https://fonts.googleapis.com/css2?family=Alegreya:ital,wght@1,700;1,800&family=Montserrat:wght@400;500;600;700&display=swap');" +
  // tulips grow up from the ground one after another, then sway
  "@keyframes qz-grow { from { transform: scaleY(0); opacity: 0; } 40% { opacity: 1; } }" +
  ".qz-grow, .qz-grow-in { transform-box: fill-box; transform-origin: 50% 100%; }" +
  ".qz-grow-in { animation: qz-grow 1.4s cubic-bezier(0.2, 0.8, 0.25, 1) calc(var(--dd, 0ms) + var(--i, 0) * 110ms) both; }" +
  ".qz-grow { transition: transform 1.4s cubic-bezier(0.2, 0.8, 0.25, 1) calc(var(--i, 0) * 110ms), opacity 0.6s ease calc(var(--i, 0) * 110ms); }" +
  "[data-reveal]:not([data-shown]) .qz-grow { transform: scaleY(0); opacity: 0; }" +
  "@keyframes qz-sway { from { rotate: -3deg; } to { rotate: 3deg; } }" +
  ".qz-sway { transform-box: fill-box; transform-origin: 50% 100%; animation: qz-sway var(--sw, 4.6s) ease-in-out var(--sd, 0s) infinite alternate; }" +
  "@media (prefers-reduced-motion: reduce) { .qz-grow, .qz-grow-in, .qz-sway { animation: none !important; transition: none !important; transform: none !important; opacity: 1 !important; } }";

const nums: CSSProperties = { fontVariantNumeric: "lining-nums tabular-nums" };
const caps: CSSProperties = { fontFamily: SANS, fontSize: 10.5, fontWeight: 600, letterSpacing: "0.26em", textTransform: "uppercase" };
const display: CSSProperties = { fontFamily: DISPLAY, fontStyle: "italic", fontWeight: 800 };
const PHONE_ICON = "M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1l-2.2 2.2Z";

type Tone = "rose" | "coral" | "blush";
const TONES: Record<Tone, [string, string, string, string, string, string]> = {
  // front petal from → to, second front petal from → to, back petal from → to
  rose: ["#F493A4", "#C92F50", "#F8B6C1", "#D9455F", "#B8264A", "#861A37"],
  coral: ["#FFC6B0", "#EE7563", "#FFD8C8", "#F29C8F", "#DF6650", "#B9473A"],
  blush: ["#FFE5EA", "#F2A7B5", "#FFF2F4", "#F6BCC7", "#E8919F", "#C9687D"],
};

/** Petal and leaf gradients shared by every tulip on the page (defined once). */
function TulipDefs() {
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      <defs>
        {(Object.keys(TONES) as Tone[]).map((k) => {
          const c = TONES[k];
          return [
            <linearGradient key={`${k}a`} id={`qz-${k}-a`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c[0]} /><stop offset="1" stopColor={c[1]} /></linearGradient>,
            <linearGradient key={`${k}b`} id={`qz-${k}-b`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={c[2]} /><stop offset="1" stopColor={c[3]} /></linearGradient>,
            <linearGradient key={`${k}c`} id={`qz-${k}-c`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c[4]} /><stop offset="1" stopColor={c[5]} /></linearGradient>,
          ];
        })}
        <linearGradient id="qz-leaf" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#4E7D52" /><stop offset="1" stopColor="#A3C493" /></linearGradient>
      </defs>
    </svg>
  );
}

/** One tulip, drawn with its stem's foot at (0, 0) and its head at y ≈ -58. */
function TulipShape({ tone = "rose", flip = false, stem = "#5E8C61", head = true, leaf = true }: { tone?: Tone; flip?: boolean; stem?: string; head?: boolean; leaf?: boolean }) {
  return (
    <g transform={flip ? "scale(-1 1)" : undefined}>
      <path d="M0 0 C1 -10 -1 -20 0 -30" stroke={stem} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      {leaf && <path d="M0 -4 C-9 -8 -15 -20 -13 -34 C-7 -26 -2 -16 0 -4Z" fill="url(#qz-leaf)" />}
      {head && (
        <>
          <path d="M0 -58 C8 -54 11 -44 10 -37 C7 -30 -7 -30 -10 -37 C-11 -44 -8 -54 0 -58Z" fill={`url(#qz-${tone}-c)`} />
          <path d="M-12 -55 C-16 -43 -13 -31 0 -28 C4 -35 1 -47 -12 -55Z" fill={`url(#qz-${tone}-a)`} />
          <path d="M12 -55 C16 -43 13 -31 0 -28 C-4 -35 -1 -47 12 -55Z" fill={`url(#qz-${tone}-b)`} />
          <path d="M-3 -50 C-2 -42 -1 -36 0 -30" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={1} fill="none" />
        </>
      )}
    </g>
  );
}

/** A single tulip that grows when it scrolls in (or on load). */
function Tulip({ height = 56, tone = "rose" as Tone, flip = false, onLoad = false, delay = 0, className = "", style }: { height?: number; tone?: Tone; flip?: boolean; onLoad?: boolean; delay?: number; className?: string; style?: CSSProperties }) {
  return (
    <svg aria-hidden viewBox="-20 -62 40 64" width={(height * 40) / 64} height={height} className={`overflow-visible ${className}`} style={style}>
      <g className="qz-sway" style={{ ["--sd" as string]: `${(delay % 900) / 1000}s` } as CSSProperties}>
        <g className={onLoad ? "qz-grow-in" : "qz-grow"} style={{ ["--dd" as string]: `${delay}ms` } as CSSProperties}>
          <TulipShape tone={tone} flip={flip} />
        </g>
      </g>
    </svg>
  );
}

/** Just the flower head, for the programme stem. */
function Bud({ size = 22, tone = "rose" as Tone, leaf = false }: { size?: number; tone?: Tone; leaf?: boolean }) {
  return (
    <svg aria-hidden viewBox="-14 -60 28 34" width={(size * 28) / 34} height={size} className="block overflow-visible">
      <TulipShape tone={tone} stem="transparent" leaf={leaf} />
    </svg>
  );
}

/** A row of tulips growing out of the bottom edge of a block. */
const MEADOW: { x: number; s: number; tone: Tone; flip?: boolean }[] = [
  { x: 14, s: 0.78, tone: "coral" },
  { x: 48, s: 1.08, tone: "rose", flip: true },
  { x: 86, s: 0.86, tone: "blush" },
  { x: 120, s: 1.22, tone: "rose" },
  { x: 160, s: 0.92, tone: "coral", flip: true },
  { x: 200, s: 1.34, tone: "rose" },
  { x: 240, s: 0.94, tone: "coral" },
  { x: 280, s: 1.18, tone: "rose", flip: true },
  { x: 316, s: 0.84, tone: "blush", flip: true },
  { x: 352, s: 1.06, tone: "rose" },
  { x: 386, s: 0.76, tone: "coral", flip: true },
];

function Meadow({ onLoad = false, delay = 0, light = false, className = "" }: { onLoad?: boolean; delay?: number; light?: boolean; className?: string }) {
  // grow from the middle outwards
  const order = MEADOW.map((_, i) => Math.abs(i - (MEADOW.length - 1) / 2));
  return (
    <svg aria-hidden viewBox="0 0 400 86" preserveAspectRatio="xMidYMax meet" className={`block h-auto w-full overflow-visible ${className}`}>
      {MEADOW.map((f, i) => (
        <g key={i} transform={`translate(${f.x} 86) scale(${f.s})`}>
          <g className="qz-sway" style={{ ["--sw" as string]: `${4 + (i % 3) * 0.7}s`, ["--sd" as string]: `${-(i * 0.6)}s` } as CSSProperties}>
            <g className={onLoad ? "qz-grow-in" : "qz-grow"} style={{ ["--i" as string]: order[i], ["--dd" as string]: `${delay}ms` } as CSSProperties}>
              <TulipShape tone={light && f.tone === "rose" ? "blush" : f.tone} flip={f.flip} stem={light ? "#8DB58A" : LEAF} />
            </g>
          </g>
        </g>
      ))}
    </svg>
  );
}

function Head({ kicker, title, light = false }: { kicker?: string; title: string; light?: boolean }) {
  return (
    <div className="mb-10 px-6 text-center">
      <div {...rv("fade")} className="flex justify-center">
        <Tulip height={46} tone={light ? "blush" : "rose"} delay={title.length * 40} />
      </div>
      {kicker && <p {...rv("fade", 80)} className="mt-3" style={{ ...caps, color: light ? CORAL : TULIP }}>{kicker}</p>}
      <RevealWords as="h2" text={title} style={{ ...display, fontSize: fitFont(title, "clamp(32px, 9vw, 40px)", EM.alegreyaItalicBold), lineHeight: 1.08, color: light ? NIGHT_TEXT : BERRY, marginTop: 8 }} />
    </div>
  );
}

function Button({ href, children, external }: { href: string; children: ReactNode; external?: boolean }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 transition-transform active:scale-[0.97]"
      style={{ ...caps, fontSize: 11.5, color: WHITE, background: TULIP, boxShadow: "0 14px 28px -14px rgba(201,58,85,0.85)" }}
    >
      {children}
    </a>
  );
}

const field: CSSProperties = { fontFamily: SANS, fontSize: 16, color: INK, background: WHITE, border: `1px solid ${LINE}` };

export default function Qyzgaldaq({ wedding }: { wedding: Wedding; defaultLang?: "kk" | "mn" }) {
  const inv = buildInvite(wedding, "kk", "women");
  const t = inv.t;
  const [view, setView] = useState<number | null>(null);
  const rsvpBox = useRef<HTMLDivElement>(null);
  const rsvp = useRsvp(inv.id, inv.lang, inv.kind, () => burstConfetti([TULIP, CORAL, "#F8B6C1", "#A3C493", WHITE], rsvpBox.current));
  const wishes = useWishes(inv.id, inv.lang, inv.kind);
  const [showAll, setShowAll] = useState(false);
  const heroName = inv.kind === "uzatu" ? inv.names[0] : inv.coupleLine;
  const petals = ["#F29C8F", "#F7B2BE", "#E85D75", "#FFD3C2"];
  const n = inv.gallery.length;
  // one wide photo, then two pairs; a last photo left alone goes wide too
  const wide = (i: number) => i % 5 === 0 || (i === n - 1 && (i % 5) % 2 === 1);

  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ background: PEACH, color: INK, fontFamily: SANS }}>
      <StaticCss css={FONTS} />
      <TulipDefs />
      {inv.locked && <PaymentLock text={t.locked} font={DISPLAY} />}
      <FloatingMusic src={inv.song} color={WHITE} background={TULIP} />
      <TopDock items={inv.sections} theme={{ background: "rgba(255,255,255,0.82)", color: MUTED, activeBackground: TULIP, activeColor: WHITE, border: "rgba(255,255,255,0.95)", font: SANS, shadow: "0 10px 26px -16px rgba(122,31,61,0.55)" }} />

      {/* ─── HERO: big photo, a meadow of tulips growing under the name ─── */}
      <header id={S.hero} className="relative overflow-hidden text-center" style={{ background: `linear-gradient(180deg, ${PEACH_DEEP} 0%, ${PEACH} 100%)` }}>
        <CanvasFx kind="petals" colors={petals} density={0.7} style={softBottom} />
        <HeroPhoto src={inv.mainPhoto} fallback={PEACH_DEEP} fade fadeHeight={36} />
        <div className="relative -mt-8 px-6">
          <h1 className="hero-in" style={{ ...display, fontSize: fitFont(heroName, "clamp(56px, 17vw, 82px)", EM.alegreyaItalicBold), lineHeight: 1, color: BERRY, ["--d" as string]: "250ms" }}>
            {heroName}
          </h1>
          {inv.date && (
            <p className="mt-5 flex items-center justify-center gap-3 hero-in" style={{ ...caps, ...nums, fontSize: 12.5, color: TULIP, ["--d" as string]: "500ms" }}>
              <span className="h-px w-8" style={{ background: CORAL }} />
              {inv.dots}
              {inv.date.time ? ` · ${inv.date.time}` : ""}
              <span className="h-px w-8" style={{ background: CORAL }} />
            </p>
          )}
        </div>
        <Meadow onLoad delay={700} className="relative mt-8 px-2" />
      </header>

      {/* ─── INVITATION ─── */}
      <section id={S.invite} className={`relative pt-12 scroll-mt-20 ${inv.extraPhoto ? "pb-4" : "pb-14"}`}>
        <Head title="Құрметті қонақтар!" />
        <div {...rv("blur")} className="mx-auto max-w-[400px] px-7 text-center">
          {inv.invitation.split("\n").map((line, i) => (
            <p key={i} className={i ? "mt-3" : ""} style={{ fontSize: 16, lineHeight: 1.85, fontWeight: i ? 400 : 500, color: i ? MUTED : INK }}>
              {line}
            </p>
          ))}
          {inv.organizer && (
            <div className="mt-9">
              <p style={{ ...caps, color: TULIP }}>{t.hosts}</p>
              <p className="mt-2" style={{ ...display, fontSize: fitFont(inv.organizer, "30px", EM.alegreyaItalicBold, 56), lineHeight: 1.15, color: BERRY }}>{inv.organizer}</p>
            </div>
          )}
        </div>
        {inv.extraPhoto && (
          <div {...rv("zoom")} className="relative mt-12 px-5">
            <img src={inv.extraPhoto} alt="" loading="lazy" className="block aspect-[4/5] w-full rounded-[24px] object-cover" style={{ boxShadow: "0 26px 50px -30px rgba(122,31,61,0.55)" }} />
            <div className="absolute -bottom-3 right-7 flex items-end">
              <Tulip height={64} tone="coral" flip />
              <Tulip height={86} tone="rose" delay={150} className="-ml-3" />
            </div>
          </div>
        )}
      </section>

      {/* ─── DATE: a berry band, tulips rising from its edge ─── */}
      {inv.date && (
        <section id={S.date} className="relative mt-6 overflow-hidden pt-16 scroll-mt-20" style={{ background: `linear-gradient(180deg, ${BERRY} 0%, ${BERRY_DEEP} 100%)`, color: NIGHT_TEXT }}>
          <CanvasFx kind="petals" colors={["#F7B2BE", "#F29C8F", "#FFD3C2"]} density={0.5} />
          <div className="relative">
            <Head kicker={t.date} title={t.save} light />
            <div {...rv("zoom")} className="px-6 text-center">
              <p style={{ ...caps, fontSize: 12.5, color: CORAL }}>{inv.month}</p>
              <p style={{ ...display, ...nums, fontSize: 132, lineHeight: 1, color: NIGHT_TEXT }}>{inv.date.day}</p>
              <p className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1" style={{ ...caps, ...nums, fontSize: 11.5, color: "rgba(255,241,234,0.8)" }}>
                <span>{inv.weekday}</span>
                <span style={{ color: CORAL }}>✿</span>
                <span>{inv.date.year}</span>
                {inv.date.time && (
                  <>
                    <span style={{ color: CORAL }}>✿</span>
                    <span style={{ color: NIGHT_TEXT }}>{inv.date.time}</span>
                  </>
                )}
              </p>
            </div>
            <LiveCountdown date={inv.date?.date}>
              {(cd) => cd && cd.state !== "past" && (
                <div {...rv("rise", 100)} className="mt-10 px-5 text-center">
                  <p style={{ ...caps, color: CORAL }}>{cd.state === "today" ? t.today : t.countdown}</p>
                  {cd.state === "before" && (
                    <div className="mx-auto mt-5 grid max-w-[360px] grid-cols-4 gap-2.5">
                      {cd.parts.map((v, i) => (
                        <div key={i} className="flex flex-col items-center gap-1 rounded-[18px] py-4" style={{ background: "rgba(255,241,234,0.08)", border: "1px solid rgba(255,241,234,0.2)" }}>
                          <span style={{ ...display, ...nums, fontSize: 34, lineHeight: 1, color: NIGHT_TEXT }}>{i ? pad2(v) : v}</span>
                          <span style={{ ...caps, fontSize: 8.5, letterSpacing: "0.12em", color: "rgba(255,241,234,0.7)" }}>{t.unitsShort[i]}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </LiveCountdown>
            <div {...rv("fade")} data-rv-side="none" className="mt-10 px-2">
              <Meadow light />
            </div>
          </div>
        </section>
      )}

      {/* ─── PROGRAM: buds along a green stem ─── */}
      {inv.has.program && (
        <section id={S.program} className="relative py-14 scroll-mt-20">
          <Head kicker={t.program} title={t.programFull} />
          <div className="relative mx-auto max-w-[390px] px-5">
            <span aria-hidden className="absolute top-5 bottom-5 w-[2px] rounded-full" style={{ left: "calc(20px + 74px + 17px)", background: `linear-gradient(180deg, transparent, ${LEAF} 10%, ${LEAF} 90%, transparent)` }} />
            {inv.program.map((p, i) => (
              <div key={i} {...rv("rise", i * 80)} className="relative grid grid-cols-[74px_36px_1fr] items-center py-3.5">
                <span className="text-right" style={{ ...display, ...nums, fontSize: 23, color: TULIP }}>{p.time || "—"}</span>
                <span className="flex justify-center">
                  <Bud size={24} tone={i % 2 ? "coral" : "rose"} leaf />
                </span>
                <span className="pl-1 text-[15.5px] font-medium leading-snug" style={{ color: INK }}>{p.title}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ─── VENUE ─── */}
      {inv.has.venue && (
        <section id={S.venue} className="relative py-14 scroll-mt-20" style={{ background: `linear-gradient(180deg, ${PEACH} 0%, ${PEACH_DEEP} 50%, ${PEACH} 100%)` }}>
          <Head kicker={t.venue} title={inv.venueName ?? t.venueFull} />
          {inv.venuePhoto && (
            <div {...rv("fade")} className="relative px-5">
              <img src={inv.venuePhoto} alt="" loading="lazy" className="block aspect-[4/3] w-full rounded-[24px] object-cover" style={{ boxShadow: "0 26px 50px -30px rgba(122,31,61,0.55)" }} />
              <div className="absolute -bottom-3 left-7 flex items-end">
                <Tulip height={84} tone="rose" />
                <Tulip height={60} tone="coral" flip delay={150} className="-ml-3" />
              </div>
            </div>
          )}
          {inv.venueAddress && <p {...rv("fade")} className="mt-8 px-8 text-center text-[15.5px] font-medium leading-relaxed" style={{ color: MUTED }}>{inv.venueAddress}</p>}
          {inv.location.mapsUrl && (
            <div className="mt-8 text-center">
              <Button href={inv.location.mapsUrl} external>{t.route} →</Button>
            </div>
          )}
        </section>
      )}

      {/* ─── GALLERY ─── */}
      {inv.has.gallery && (
        <section id={S.gallery} className="relative py-14 scroll-mt-20">
          <Head kicker={t.gallery} title={t.galleryTitle} />
          <div className="grid grid-cols-2 gap-2 px-4">
            {inv.gallery.map((src, i) => (
              <button key={i} type="button" onClick={() => setView(i)} {...rv("zoom", (i % 2) * 90)} className={`block overflow-hidden rounded-[18px] ${wide(i) ? "col-span-2" : ""}`}>
                <img src={src} alt="" loading="lazy" className={`block w-full object-cover transition-transform duration-700 active:scale-[1.03] ${wide(i) ? "aspect-[16/11]" : "aspect-[4/5]"}`} />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* ─── INFO ─── */}
      {inv.has.info && (
        <section id={S.info} className="relative py-14 scroll-mt-20">
          <Head kicker={t.info} title={t.infoTitle} />
          <div className="mx-auto max-w-[400px] space-y-3 px-5">
            {inv.info.map((it, i) => (
              <div key={i} {...rv("rise", i * 80)} className="flex gap-3 rounded-[20px] px-5 py-5" style={{ background: WHITE, boxShadow: "0 16px 32px -26px rgba(122,31,61,0.5)" }}>
                <span className="mt-0.5 shrink-0"><Bud size={20} tone={i % 2 ? "coral" : "rose"} /></span>
                <div className="min-w-0">
                  <p style={{ ...caps, color: TULIP }}>{it.title}</p>
                  <p className="mt-1.5 text-[15px] leading-relaxed" style={{ color: INK }}>{it.text}</p>
                </div>
              </div>
            ))}
          </div>
          {inv.tel && (
            <div className="mt-8 text-center">
              <Button href={inv.tel}>
                <svg aria-hidden viewBox="0 0 24 24" width={15} height={15} fill="currentColor"><path d={PHONE_ICON} /></svg>
                {inv.phone}
              </Button>
            </div>
          )}
        </section>
      )}

      {/* ─── RSVP ─── */}
      <section id={S.rsvp} className="relative py-16 scroll-mt-20" style={{ background: `linear-gradient(180deg, ${PEACH} 0%, ${PEACH_DEEP} 50%, ${PEACH} 100%)` }}>
        <Head kicker={t.rsvp} title={t.rsvpTitle} />
        <div ref={rsvpBox} {...rv("rise")} className="px-5">
          <div className="mx-auto max-w-[400px] rounded-[26px] px-6 py-8" style={{ background: WHITE, boxShadow: "0 28px 56px -34px rgba(122,31,61,0.55)" }}>
            {rsvp.done ? (
              <div className="py-2 text-center">
                <div className="flex items-end justify-center">
                  <Tulip height={54} tone="coral" flip onLoad />
                  <Tulip height={72} tone="rose" onLoad delay={150} className="-mx-2" />
                  <Tulip height={54} tone="blush" onLoad delay={300} />
                </div>
                <p className="mt-4" style={{ ...display, fontSize: 40, lineHeight: 1.1, color: BERRY }}>{rsvp.t.thanks}</p>
                <p className="mt-2" style={{ color: MUTED }}>{rsvp.t.received}</p>
                <button type="button" onClick={rsvp.again} className="mt-5" style={{ ...caps, color: TULIP }}>{rsvp.t.another}</button>
              </div>
            ) : (
              <>
                <p className="text-center text-[14.5px] leading-relaxed" style={{ color: MUTED }}>{t.rsvpHint}</p>
                <label className="mt-7 block" style={{ ...caps, color: TULIP }}>
                  {rsvp.t.name}
                  <input
                    value={rsvp.name}
                    onChange={(e) => rsvp.setName(e.target.value)}
                    placeholder={rsvp.t.namePlaceholder}
                    className="mt-2 block w-full rounded-2xl px-4 py-3.5 outline-none placeholder:text-[rgba(128,89,106,0.55)]"
                    style={{ ...field, fontWeight: 500, letterSpacing: 0, textTransform: "none" }}
                  />
                </label>
                <p className="mt-7 text-center" style={{ ...caps, color: TULIP }}>{rsvp.t.question}</p>
                <div role="radiogroup" className="mt-4 grid grid-cols-3 gap-2">
                  {rsvp.t.options.map((o) => {
                    const on = rsvp.status === o.value;
                    return (
                      <button
                        key={o.value}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => rsvp.setStatus(o.value)}
                        className="flex min-h-[56px] items-center justify-center rounded-2xl px-1.5 py-2.5 text-center transition-all duration-300"
                        style={{ background: on ? TULIP : PEACH, color: on ? WHITE : INK, boxShadow: on ? "0 12px 22px -12px rgba(201,58,85,0.9)" : undefined }}
                      >
                        <span className="block text-[12.5px] font-semibold leading-tight">{o.label}</span>
                      </button>
                    );
                  })}
                </div>
                {rsvp.status && <p className="mt-3 text-center text-[14.5px]" style={{ color: BERRY }}>{rsvp.t.options.find((o) => o.value === rsvp.status)?.desc}</p>}
                {rsvp.error && <p className="mt-3 text-center text-[13px] text-red-700">{rsvp.error}</p>}
                <button
                  type="button"
                  onClick={rsvp.submit}
                  disabled={!rsvp.canSubmit}
                  className="mt-7 w-full rounded-full py-4 transition-colors duration-300"
                  style={{ ...caps, fontSize: 12, color: WHITE, background: rsvp.canSubmit || rsvp.loading ? BERRY : OFF }}
                >
                  {rsvp.loading ? rsvp.t.sending : rsvp.t.send}
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ─── WISHES ─── */}
      <section id={S.wishes} className="relative py-14 scroll-mt-20">
        <Head kicker="Бата-тілек" title={t.wishesTitle} />
        <div className="mx-auto max-w-[400px] space-y-3 px-5">
          {wishes.list.length === 0 && (
            <p {...rv("fade")} className="rounded-[20px] px-6 py-7 text-center" style={{ fontSize: 15.5, color: MUTED, background: PEACH_DEEP }}>
              {wishes.t.empty}
            </p>
          )}
          {(showAll ? wishes.list : wishes.list.slice(0, 4)).map((m, i) => (
            <figure key={m.id} {...rv("rise", Math.min(i, 3) * 70)} className="relative rounded-[20px] px-5 pt-5 pb-4" style={{ background: WHITE, boxShadow: "0 16px 32px -26px rgba(122,31,61,0.5)" }}>
              <span aria-hidden className="absolute right-4 top-4"><Bud size={18} tone={i % 2 ? "coral" : "rose"} /></span>
              <p className="relative whitespace-pre-line break-words pr-6 text-[15px] leading-relaxed" style={{ color: INK }}>{m.message}</p>
              <figcaption className="mt-3 flex items-center justify-between gap-3 text-[12.5px]">
                <span style={{ ...display, fontSize: 17, color: BERRY }}>{m.sender_name}</span>
                <span className="shrink-0" style={{ color: MUTED }}>{wishes.date(m.created_at)}</span>
              </figcaption>
            </figure>
          ))}
          {wishes.list.length > 4 && (
            <button type="button" onClick={() => setShowAll((v) => !v)} className="block w-full pt-2 text-center text-[13px] font-semibold underline underline-offset-4" style={{ color: BERRY }}>
              {showAll ? wishes.t.less : wishes.t.more(wishes.list.length - 4)}
            </button>
          )}
        </div>

        <div {...rv("rise")} className="mx-auto mt-10 max-w-[400px] px-5">
          <input
            value={wishes.name}
            onChange={(e) => wishes.setName(e.target.value)}
            placeholder={wishes.t.namePlaceholder}
            aria-label={wishes.t.name}
            className="w-full rounded-2xl px-4 py-3.5 outline-none placeholder:text-[rgba(128,89,106,0.6)]"
            style={field}
          />
          <textarea
            value={wishes.text}
            onChange={(e) => wishes.setText(e.target.value)}
            placeholder={wishes.t.messagePlaceholder}
            aria-label={wishes.t.message}
            rows={3}
            maxLength={WISH_MAX}
            className="mt-2.5 w-full resize-none rounded-2xl px-4 py-3.5 outline-none placeholder:text-[rgba(128,89,106,0.6)]"
            style={field}
          />
          <div className="mt-4 flex items-center justify-between gap-3">
            <span className="text-[12px]" style={{ color: wishes.error ? "#B4232F" : TULIP }}>
              {wishes.error || (wishes.sent ? wishes.t.sent : `${wishes.text.length}/${WISH_MAX}`)}
            </span>
            <button type="button" onClick={wishes.submit} disabled={!wishes.canSubmit} className="rounded-full px-7 py-3 transition-colors duration-300" style={{ ...caps, fontSize: 11.5, color: WHITE, background: wishes.canSubmit || wishes.loading ? TULIP : OFF }}>
              {wishes.loading ? wishes.t.sending : wishes.t.send}
            </button>
          </div>
        </div>
      </section>

      {/* ─── FOOTER: berry dusk, a meadow along the top ─── */}
      <footer className="relative overflow-hidden text-center" style={{ background: `linear-gradient(180deg, ${BERRY} 0%, ${BERRY_DEEP} 100%)`, color: NIGHT_TEXT }}>
        <CanvasFx kind="petals" colors={["#F7B2BE", "#F29C8F", "#FFD3C2"]} density={0.5} />
        <div className="relative px-6 pt-14">
          <p {...rv("fade")} style={{ ...caps, color: CORAL }}>{t.withLove}</p>
          <p className="mt-3" style={{ ...display, fontSize: fitFont(inv.organizer ?? heroName, "38px", EM.alegreyaItalicBold), lineHeight: 1.1, color: NIGHT_TEXT }}>{inv.organizer ?? heroName}</p>
          <p className="mt-2 text-[15.5px]" style={{ color: "rgba(255,241,234,0.75)" }}>{t.footer}</p>
          <FooterNote
            t={t}
            className="mx-auto mt-10 max-w-[340px]"
            theme={{
              color: NIGHT_TEXT,
              muted: "rgba(255,241,234,0.66)",
              accent: CORAL,
              line: "rgba(242,156,143,0.32)",
              font: SANS,
              display: DISPLAY,
              displayStyle: { fontStyle: "italic", fontWeight: 800, fontSize: 28, color: "#FFD3C2" },
              button: { background: CORAL, color: BERRY_DEEP, borderRadius: 999 },
            }}
          />
        </div>
        <div {...rv("fade")} data-rv-side="none" className="relative mt-14 px-2">
          <Meadow light />
        </div>
      </footer>

      {view !== null && <Lightbox urls={inv.gallery} index={view} onClose={() => setView(null)} onIndex={setView} closeLabel={t.close} />}
    </div>
  );
}
