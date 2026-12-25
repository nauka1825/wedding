"use client";

/**
 * Інжу — қыз ұзату, soft and luminous like a string of pearls. Pearl ivory
 * and blush paper, rose-gold and rosewood ink, champagne thread. Pearl
 * strands are the motif: they hang under the bride's name, frame the day of
 * the date and thread the programme, each pearl popping in one by one.
 * Yeseva One (a bold, feminine display) with Nunito; Kazakh only.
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

const PEARL = "#FBF7F2";
const BLUSH = "#F3E3DE";
const BLUSH_SOFT = "#F8EDE9";
const WHITE = "#FFFFFF";
const ROSEGOLD = "#B8796A"; // dark enough for small text on pearl
const ROSEWOOD = "#6E3B47";
const CHAMPAGNE = "#C7A46A";
const INK = "#3E2A2E";
const MUTED = "#7C6467";
const LINE = "rgba(184,121,106,0.28)";
const OFF = "#D9C9C4";
const NIGHT = "#4A2530";
const NIGHT_TEXT = "#FBEFEA";

const DISPLAY = "'Yeseva One', Georgia, serif";
const SANS = "'Nunito', system-ui, sans-serif";
const FONTS =
  "@import url('https://fonts.googleapis.com/css2?family=Yeseva+One&family=Nunito:wght@400;500;600;700&display=swap');" +
  // pearls pop in one by one from the centre, the thread draws itself
  "@keyframes inju-pop { from { opacity: 0; transform: scale(0.15); } }" +
  ".inju-pop, .inju-pop-in { transform-box: fill-box; transform-origin: center; }" +
  ".inju-pop-in { animation: inju-pop 0.7s cubic-bezier(0.3, 1.5, 0.5, 1) calc(var(--dd, 0ms) + var(--i) * 55ms) both; }" +
  ".inju-pop { transition: opacity 0.5s ease calc(var(--i) * 55ms), transform 0.7s cubic-bezier(0.3, 1.5, 0.5, 1) calc(var(--i) * 55ms); }" +
  "[data-reveal]:not([data-shown]) .inju-pop { opacity: 0; transform: scale(0.15); }" +
  "@keyframes inju-draw { from { stroke-dashoffset: 1.1; } }" +
  ".inju-draw, .inju-draw-in { stroke-dasharray: 1 1.2; stroke-dashoffset: 0; }" +
  ".inju-draw-in { animation: inju-draw 1.6s cubic-bezier(0.45, 0, 0.2, 1) var(--dd, 0ms) both; }" +
  ".inju-draw { transition: stroke-dashoffset 1.6s cubic-bezier(0.45, 0, 0.2, 1); }" +
  "[data-reveal]:not([data-shown]) .inju-draw { stroke-dashoffset: 1.1; }" +
  // a pearly light passes over the bride's name now and then
  "@keyframes inju-shine { 0%, 55% { background-position: 130% 0; } 100% { background-position: -30% 0; } }" +
  `.inju-shine { background: linear-gradient(105deg, ${ROSEWOOD} 0%, ${ROSEWOOD} 40%, #B8796A 46%, #F6DDD3 50%, #B8796A 54%, ${ROSEWOOD} 60%, ${ROSEWOOD} 100%); background-size: 260% 100%; background-position: 130% 0; -webkit-background-clip: text; background-clip: text; color: transparent; animation: inju-shine 7s ease-in-out 2s infinite; }` +
  "@media (prefers-reduced-motion: reduce) { .inju-pop, .inju-pop-in, .inju-draw, .inju-draw-in, .inju-shine { animation: none !important; transition: none !important; opacity: 1 !important; transform: none !important; stroke-dashoffset: 0 !important; } }";

const nums: CSSProperties = { fontVariantNumeric: "lining-nums tabular-nums" };
const caps: CSSProperties = { fontFamily: SANS, fontSize: 11, fontWeight: 700, letterSpacing: "0.26em", textTransform: "uppercase" };
/** A pearl as a CSS background, for the programme beads. */
const pearlBg = "radial-gradient(circle at 34% 30%, #FFFFFF 0%, #F7EDE8 38%, #DFC3BA 76%, #B48E85 100%)";
const band = `linear-gradient(180deg, ${PEARL} 0%, ${BLUSH_SOFT} 14%, ${BLUSH_SOFT} 86%, ${PEARL} 100%)`;
const PHONE_ICON = "M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1l-2.2 2.2Z";

/** Gradients shared by every pearl on the page (defined once). */
function PearlDefs() {
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      <defs>
        <radialGradient id="inju-pearl" cx="0.34" cy="0.3" r="0.78">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.38" stopColor="#F7EDE8" />
          <stop offset="0.76" stopColor="#DFC3BA" />
          <stop offset="1" stopColor="#B48E85" />
        </radialGradient>
      </defs>
    </svg>
  );
}

/**
 * A strand of graduated pearls hanging in a soft curve, optionally with a
 * drop pearl in the middle. `onLoad` animates on page load (hero), otherwise
 * it animates when the nearest [data-reveal] block scrolls in.
 */
function Strand({
  width = 240,
  n = 17,
  sag = 14,
  drop = false,
  thread = CHAMPAGNE,
  onLoad = false,
  delay = 0,
  className = "mx-auto block",
}: {
  width?: number | string;
  n?: number;
  sag?: number;
  drop?: boolean;
  thread?: string;
  onLoad?: boolean;
  delay?: number;
  className?: string;
}) {
  const y0 = 8;
  const h = y0 + sag + 10 + (drop ? 26 : 0);
  const mid = (n - 1) / 2;
  const pts = Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    // rounded, so the server and the browser print the same numbers
    const f = (v: number) => Math.round(v * 100) / 100;
    return { x: f(300 * t), y: f(y0 + 4 * sag * t * (1 - t)), r: f(3.2 + 4.2 * Math.sin(Math.PI * t)) };
  });
  const pop = onLoad ? "inju-pop-in" : "inju-pop";
  const dd = { ["--dd" as string]: `${delay}ms` } as CSSProperties;
  return (
    <svg aria-hidden viewBox={`-8 0 316 ${h}`} width={width} className={`overflow-visible ${className}`} style={{ filter: "drop-shadow(0 1.5px 1.5px rgba(62,42,46,0.32))" }}>
      <path d={`M0 ${y0} Q150 ${y0 + 2 * sag} 300 ${y0}`} pathLength={1} className={onLoad ? "inju-draw-in" : "inju-draw"} style={dd} fill="none" stroke={thread} strokeWidth={0.9} />
      {drop && (
        <g className={pop} style={{ ...dd, ["--i" as string]: mid + 2 } as CSSProperties}>
          <path d={`M150 ${y0 + sag + 5} V${y0 + sag + 13}`} stroke={thread} strokeWidth={0.9} />
          <path d={`M150 ${y0 + sag + 13} C157 ${y0 + sag + 20} 158 ${y0 + sag + 29} 150 ${y0 + sag + 34} C142 ${y0 + sag + 29} 143 ${y0 + sag + 20} 150 ${y0 + sag + 13}Z`} fill="url(#inju-pearl)" />
        </g>
      )}
      {pts.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="url(#inju-pearl)" className={pop} style={{ ...dd, ["--i" as string]: Math.round(Math.abs(i - mid)) } as CSSProperties} />
      ))}
    </svg>
  );
}

/** A short straight row of pearls growing towards the day number. */
function Row({ flip = false }: { flip?: boolean }) {
  const n = 7;
  return (
    <svg aria-hidden viewBox="0 0 120 30" className="block h-auto w-full overflow-visible" style={{ transform: flip ? "scaleX(-1)" : undefined, filter: "drop-shadow(0 1.5px 1.5px rgba(62,42,46,0.22))" }}>
      <path d="M0 15 H116" pathLength={1} className="inju-draw" fill="none" stroke={CHAMPAGNE} strokeWidth={0.9} />
      {Array.from({ length: n }, (_, i) => {
        const r = 2.6 + i * 0.75;
        const x = 6 + i * 16.5;
        return <circle key={i} cx={x} cy={15} r={r} fill="url(#inju-pearl)" className="inju-pop" style={{ ["--i" as string]: n - i } as CSSProperties} />;
      })}
    </svg>
  );
}

function Head({ kicker, title }: { kicker?: string; title: string }) {
  return (
    <div className="mb-10 px-6 text-center">
      {kicker && <p {...rv("fade")} style={{ ...caps, color: ROSEGOLD }}>{kicker}</p>}
      <RevealWords as="h2" text={title} style={{ fontFamily: DISPLAY, fontSize: fitFont(title, "clamp(30px, 8.6vw, 38px)", EM.yeseva), lineHeight: 1.12, color: ROSEWOOD, marginTop: kicker ? 12 : 0 }} />
      <div {...rv("fade", 120)} className="mt-4">
        <Strand width={132} n={11} sag={7} />
      </div>
    </div>
  );
}

function Button({ href, children, external }: { href: string; children: ReactNode; external?: boolean }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 transition-transform active:scale-[0.97]"
      style={{ ...caps, fontSize: 11.5, color: WHITE, background: ROSEWOOD, boxShadow: "0 14px 28px -14px rgba(110,59,71,0.75)" }}
    >
      {children}
    </a>
  );
}

const field: CSSProperties = { fontFamily: SANS, fontSize: 16, color: INK, background: WHITE, border: `1px solid ${LINE}` };

export default function Inju({ wedding }: { wedding: Wedding; defaultLang?: "kk" | "mn" }) {
  const inv = buildInvite(wedding, "kk", "women");
  const t = inv.t;
  const [view, setView] = useState<number | null>(null);
  const rsvpBox = useRef<HTMLDivElement>(null);
  const rsvp = useRsvp(inv.id, inv.lang, inv.kind, () => burstConfetti([WHITE, BLUSH, "#E4CEC7", CHAMPAGNE, ROSEGOLD], rsvpBox.current));
  const wishes = useWishes(inv.id, inv.lang, inv.kind);
  const [showAll, setShowAll] = useState(false);
  const heroName = inv.kind === "uzatu" ? inv.names[0] : inv.coupleLine;
  const n = inv.gallery.length;
  const wide = (i: number) => i % 3 === 0 || (i % 3 === 1 && i === n - 1);
  const pearlFx = ["#FFFFFF", "#F6E7E2", "#EBD3CB", "#E3CBA0"];

  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ background: PEARL, color: INK, fontFamily: SANS }}>
      <StaticCss css={FONTS} />
      <PearlDefs />
      {inv.locked && <PaymentLock text={t.locked} font={DISPLAY} />}
      <FloatingMusic src={inv.song} color={ROSEWOOD} background="rgba(255,255,255,0.88)" />
      <TopDock items={inv.sections} theme={{ background: "rgba(255,255,255,0.8)", color: MUTED, activeBackground: ROSEWOOD, activeColor: WHITE, border: "rgba(255,255,255,0.95)", font: SANS, shadow: "0 10px 26px -16px rgba(110,59,71,0.55)" }} />

      {/* ─── HERO: big photo, the bride's name in pearl light ─── */}
      <header id={S.hero} className="relative overflow-hidden pb-14 text-center" style={{ background: `linear-gradient(180deg, ${BLUSH} 0%, ${PEARL} 100%)` }}>
        <CanvasFx kind="bokeh" colors={pearlFx} density={1.1} style={softBottom} />
        <HeroPhoto src={inv.mainPhoto} fallback={BLUSH} fade fadeHeight={36} />
        <div className="relative -mt-8 px-6">
          <div className="hero-in" style={{ ["--d" as string]: "200ms" }}>
            <h1 className="inju-shine" style={{ fontFamily: DISPLAY, fontSize: fitFont(heroName, "clamp(54px, 16vw, 78px)", EM.yeseva), lineHeight: 1.02 }}>
              {heroName}
            </h1>
          </div>
          <div className="mt-4 hero-in" style={{ ["--d" as string]: "450ms" }}>
            <Strand width={280} n={19} sag={16} drop onLoad delay={600} />
          </div>
          {inv.date && (
            <p className="mt-5 hero-in" style={{ ...caps, ...nums, fontSize: 12.5, color: ROSEWOOD, ["--d" as string]: "700ms" }}>
              {inv.dots}
              {inv.date.time ? <span style={{ color: ROSEGOLD }}> · {inv.date.time}</span> : null}
            </p>
          )}
        </div>
      </header>

      {/* ─── INVITATION ─── */}
      <section id={S.invite} className={`relative pt-12 scroll-mt-20 ${inv.extraPhoto ? "pb-4" : "pb-14"}`}>
        <Head title="Құрметті қонақтар!" />
        <div {...rv("blur")} className="mx-auto max-w-[400px] px-7 text-center">
          {inv.invitation.split("\n").map((line, i) => (
            <p key={i} className={i ? "mt-3" : ""} style={{ fontSize: 16.5, lineHeight: 1.8, fontWeight: i ? 400 : 600, color: i ? MUTED : INK }}>
              {line}
            </p>
          ))}
          {inv.organizer && (
            <div className="mt-9">
              <p style={{ ...caps, fontSize: 10.5, color: ROSEGOLD }}>{t.hosts}</p>
              <p className="mt-2" style={{ fontFamily: DISPLAY, fontSize: fitFont(inv.organizer, "28px", EM.yeseva, 56), lineHeight: 1.2, color: ROSEWOOD }}>{inv.organizer}</p>
            </div>
          )}
        </div>
        {inv.extraPhoto && (
          <div {...rv("zoom")} className="mt-12 px-5">
            <img src={inv.extraPhoto} alt="" loading="lazy" className="block aspect-[4/5] w-full rounded-[26px] object-cover" style={{ boxShadow: "0 26px 50px -30px rgba(110,59,71,0.55)" }} />
          </div>
        )}
      </section>

      {/* ─── DATE: the day held between two strands ─── */}
      {inv.date && (
        <section id={S.date} className="relative overflow-hidden py-16 scroll-mt-20" style={{ background: band }}>
          <CanvasFx kind="bokeh" colors={pearlFx} density={0.7} />
          <div className="relative">
            <Head kicker={t.date} title={t.save} />
            <div {...rv("zoom")} className="mx-auto max-w-[420px] px-4 text-center">
              <p style={{ ...caps, fontSize: 13, color: ROSEGOLD }}>{inv.month}</p>
              <div className="mt-1 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <Row />
                <span style={{ ...nums, fontFamily: DISPLAY, fontSize: 104, lineHeight: 1.05, color: ROSEWOOD }}>{inv.date.day}</span>
                <Row flip />
              </div>
              <p className="mt-1 flex flex-wrap items-center justify-center gap-x-3 gap-y-1" style={{ ...caps, ...nums, fontSize: 11.5, color: MUTED }}>
                <span>{inv.weekday}</span>
                <span style={{ color: CHAMPAGNE }}>◆</span>
                <span>{inv.date.year}</span>
                {inv.date.time && (
                  <>
                    <span style={{ color: CHAMPAGNE }}>◆</span>
                    <span style={{ color: ROSEWOOD }}>{inv.date.time}</span>
                  </>
                )}
              </p>
            </div>
            <LiveCountdown date={inv.date?.date}>
              {(cd) => cd && cd.state !== "past" && (
                <div {...rv("rise", 100)} className="mt-12 px-5 text-center">
                  <p style={{ ...caps, fontSize: 10.5, color: ROSEGOLD }}>{cd.state === "today" ? t.today : t.countdown}</p>
                  {cd.state === "before" && (
                    <div className="mx-auto mt-5 grid max-w-[360px] grid-cols-4 gap-2.5">
                      {cd.parts.map((v, i) => (
                        <div key={i} className="flex flex-col items-center gap-1 rounded-[20px] py-4" style={{ background: "rgba(255,255,255,0.88)", boxShadow: "0 14px 28px -20px rgba(110,59,71,0.5)" }}>
                          <span style={{ ...nums, fontFamily: DISPLAY, fontSize: 32, lineHeight: 1, color: ROSEWOOD }}>{i ? pad2(v) : v}</span>
                          <span style={{ ...caps, fontSize: 9, letterSpacing: "0.14em", color: MUTED }}>{t.unitsShort[i]}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </LiveCountdown>
          </div>
        </section>
      )}

      {/* ─── PROGRAM: a thread of pearls ─── */}
      {inv.has.program && (
        <section id={S.program} className="relative py-14 scroll-mt-20">
          <Head kicker={t.program} title={t.programFull} />
          <div className="relative mx-auto max-w-[390px] px-6">
            <span aria-hidden className="absolute top-6 bottom-6 w-px" style={{ left: "calc(24px + 78px + 14px)", background: `linear-gradient(180deg, transparent, ${CHAMPAGNE} 12%, ${CHAMPAGNE} 88%, transparent)` }} />
            {inv.program.map((p, i) => (
              <div key={i} {...rv("rise", i * 80)} className="relative grid grid-cols-[78px_28px_1fr] items-center py-4">
                <span className="text-right" style={{ ...nums, fontFamily: DISPLAY, fontSize: 22, color: ROSEWOOD }}>{p.time || "—"}</span>
                <span className="flex justify-center">
                  <span className="block h-4 w-4 rounded-full" style={{ background: pearlBg, boxShadow: "0 2px 4px rgba(62,42,46,0.28)" }} />
                </span>
                <span className="pl-1 text-[16px] font-semibold leading-snug" style={{ color: INK }}>{p.title}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ─── VENUE: photo with a strand draped over its edge ─── */}
      {inv.has.venue && (
        <section id={S.venue} className="relative py-14 scroll-mt-20" style={{ background: band }}>
          <Head kicker={t.venue} title={inv.venueName ?? t.venueFull} />
          {inv.venuePhoto && (
            <div {...rv("fade")} className="relative px-5 pb-6">
              <img src={inv.venuePhoto} alt="" loading="lazy" className="block aspect-[4/3] w-full rounded-[26px] object-cover" style={{ boxShadow: "0 26px 50px -30px rgba(110,59,71,0.55)" }} />
              <div className="absolute inset-x-8 bottom-0">
                <Strand width="100%" n={21} sag={12} />
              </div>
            </div>
          )}
          {inv.venueAddress && <p {...rv("fade")} className="mt-6 px-8 text-center text-[16px] font-medium leading-relaxed" style={{ color: MUTED }}>{inv.venueAddress}</p>}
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
          <div className="grid grid-cols-2 gap-2.5 px-4">
            {inv.gallery.map((src, i) => (
              <button key={i} type="button" onClick={() => setView(i)} {...rv("zoom", (i % 3) * 90)} className={`block overflow-hidden rounded-[20px] ${wide(i) ? "col-span-2" : ""}`} style={{ boxShadow: "0 18px 36px -26px rgba(110,59,71,0.6)" }}>
                <img src={src} alt="" loading="lazy" className={`block w-full object-cover transition-transform duration-700 active:scale-[1.03] ${wide(i) ? "aspect-[4/3]" : "aspect-[3/4]"}`} />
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
              <div key={i} {...rv("rise", i * 80)} className="rounded-[22px] px-6 py-5" style={{ background: WHITE, boxShadow: "0 16px 32px -26px rgba(110,59,71,0.55)" }}>
                <p className="flex items-center gap-2.5" style={{ ...caps, fontSize: 10.5, color: ROSEGOLD }}>
                  <span className="block h-3 w-3 shrink-0 rounded-full" style={{ background: pearlBg, boxShadow: "0 1px 3px rgba(62,42,46,0.3)" }} />
                  {it.title}
                </p>
                <p className="mt-2 text-[15.5px] leading-relaxed" style={{ color: INK }}>{it.text}</p>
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
      <section id={S.rsvp} className="relative py-16 scroll-mt-20" style={{ background: band }}>
        <Head kicker={t.rsvp} title={t.rsvpTitle} />
        <div ref={rsvpBox} {...rv("rise")} className="px-5">
          <div className="mx-auto max-w-[400px] rounded-[28px] px-6 py-8" style={{ background: WHITE, boxShadow: "0 28px 56px -34px rgba(110,59,71,0.55)" }}>
            {rsvp.done ? (
              <div className="py-4 text-center">
                <Strand width={150} n={13} sag={9} drop />
                <p className="mt-4" style={{ fontFamily: DISPLAY, fontSize: 40, lineHeight: 1.1, color: ROSEWOOD }}>{rsvp.t.thanks}</p>
                <p className="mt-2" style={{ color: MUTED }}>{rsvp.t.received}</p>
                <button type="button" onClick={rsvp.again} className="mt-5" style={{ ...caps, fontSize: 10.5, color: ROSEGOLD }}>{rsvp.t.another}</button>
              </div>
            ) : (
              <>
                <p className="text-center text-[15px] leading-relaxed" style={{ color: MUTED }}>{t.rsvpHint}</p>
                <label className="mt-7 block" style={{ ...caps, fontSize: 10.5, color: ROSEGOLD }}>
                  {rsvp.t.name}
                  <input
                    value={rsvp.name}
                    onChange={(e) => rsvp.setName(e.target.value)}
                    placeholder={rsvp.t.namePlaceholder}
                    className="mt-2 block w-full rounded-2xl px-4 py-3.5 outline-none placeholder:text-[rgba(124,100,103,0.55)] focus:border-[#B8796A]"
                    style={{ ...field, fontWeight: 600, letterSpacing: 0, textTransform: "none" }}
                  />
                </label>
                <p className="mt-7 text-center" style={{ ...caps, fontSize: 10.5, color: ROSEGOLD }}>{rsvp.t.question}</p>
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
                        style={{ background: on ? ROSEWOOD : BLUSH_SOFT, color: on ? WHITE : INK, boxShadow: on ? "0 12px 22px -12px rgba(110,59,71,0.85)" : undefined }}
                      >
                        <span className="block text-[13px] font-bold leading-tight">{o.label}</span>
                      </button>
                    );
                  })}
                </div>
                {rsvp.status && <p className="mt-3 text-center text-[14.5px]" style={{ color: ROSEWOOD }}>{rsvp.t.options.find((o) => o.value === rsvp.status)?.desc}</p>}
                {rsvp.error && <p className="mt-3 text-center text-[13px] text-red-700">{rsvp.error}</p>}
                <button
                  type="button"
                  onClick={rsvp.submit}
                  disabled={!rsvp.canSubmit}
                  className="mt-7 w-full rounded-full py-4 transition-colors duration-300"
                  style={{ ...caps, fontSize: 12, color: WHITE, background: rsvp.canSubmit || rsvp.loading ? ROSEWOOD : OFF }}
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
            <p {...rv("fade")} className="rounded-[22px] px-6 py-7 text-center" style={{ fontSize: 16, color: MUTED, background: BLUSH_SOFT }}>
              {wishes.t.empty}
            </p>
          )}
          {(showAll ? wishes.list : wishes.list.slice(0, 4)).map((m, i) => (
            <figure key={m.id} {...rv("rise", Math.min(i, 3) * 70)} className="relative rounded-[22px] px-6 pt-6 pb-5" style={{ background: WHITE, boxShadow: "0 16px 32px -26px rgba(110,59,71,0.55)" }}>
              <span aria-hidden className="absolute right-5 top-5 block h-3 w-3 rounded-full" style={{ background: pearlBg, boxShadow: "0 1px 3px rgba(62,42,46,0.3)" }} />
              <p className="relative whitespace-pre-line break-words pr-5 text-[15.5px] leading-relaxed" style={{ color: INK }}>{m.message}</p>
              <figcaption className="mt-3 flex items-center justify-between gap-3 text-[12.5px]">
                <span style={{ fontFamily: DISPLAY, fontSize: 16, color: ROSEWOOD }}>{m.sender_name}</span>
                <span className="shrink-0" style={{ color: MUTED }}>{wishes.date(m.created_at)}</span>
              </figcaption>
            </figure>
          ))}
          {wishes.list.length > 4 && (
            <button type="button" onClick={() => setShowAll((v) => !v)} className="block w-full pt-2 text-center text-[13.5px] font-bold underline underline-offset-4" style={{ color: ROSEWOOD }}>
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
            className="w-full rounded-2xl px-4 py-3.5 outline-none placeholder:text-[rgba(124,100,103,0.6)]"
            style={field}
          />
          <textarea
            value={wishes.text}
            onChange={(e) => wishes.setText(e.target.value)}
            placeholder={wishes.t.messagePlaceholder}
            aria-label={wishes.t.message}
            rows={3}
            maxLength={WISH_MAX}
            className="mt-2.5 w-full resize-none rounded-2xl px-4 py-3.5 outline-none placeholder:text-[rgba(124,100,103,0.6)]"
            style={field}
          />
          <div className="mt-4 flex items-center justify-between gap-3">
            <span className="text-[12.5px]" style={{ color: wishes.error ? "#B4232F" : ROSEGOLD }}>
              {wishes.error || (wishes.sent ? wishes.t.sent : `${wishes.text.length}/${WISH_MAX}`)}
            </span>
            <button type="button" onClick={wishes.submit} disabled={!wishes.canSubmit} className="rounded-full px-7 py-3 transition-colors duration-300" style={{ ...caps, fontSize: 11.5, color: WHITE, background: wishes.canSubmit || wishes.loading ? ROSEWOOD : OFF }}>
              {wishes.loading ? wishes.t.sending : wishes.t.send}
            </button>
          </div>
        </div>
      </section>

      {/* ─── FOOTER: rosewood night, pearls glowing ─── */}
      <footer className="relative overflow-hidden px-6 pt-14 pb-28 text-center" style={{ background: `linear-gradient(180deg, ${ROSEWOOD} 0%, ${NIGHT} 100%)`, color: NIGHT_TEXT }}>
        <CanvasFx kind="bokeh" colors={["#FFFFFF", "#F6E7E2", "#E3CBA0"]} density={0.8} />
        <div className="relative">
          <div {...rv("fade")}>
            <Strand width={200} n={17} sag={13} drop thread="#E3CBA0" />
          </div>
          <p className="mt-6" style={{ ...caps, color: "#E3CBA0" }}>{t.withLove}</p>
          <p className="mt-3" style={{ fontFamily: DISPLAY, fontSize: fitFont(inv.organizer ?? heroName, "34px", EM.yeseva), lineHeight: 1.15, color: NIGHT_TEXT }}>{inv.organizer ?? heroName}</p>
          <p className="mt-2 text-[16px]" style={{ color: "rgba(251,239,234,0.75)" }}>{t.footer}</p>
          <FooterNote
            t={t}
            className="mx-auto mt-10 max-w-[340px]"
            theme={{
              color: NIGHT_TEXT,
              muted: "rgba(251,239,234,0.66)",
              accent: "#F2C9BE",
              line: "rgba(227,203,160,0.32)",
              font: SANS,
              display: DISPLAY,
              displayStyle: { fontSize: 26, color: "#F2C9BE" },
              button: { background: "#F2C9BE", color: NIGHT, borderRadius: 999 },
            }}
          />
        </div>
      </footer>

      {view !== null && <Lightbox urls={inv.gallery} index={view} onClose={() => setView(null)} onIndex={setView} closeLabel={t.close} />}
    </div>
  );
}
