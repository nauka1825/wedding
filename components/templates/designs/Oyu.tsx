"use client";

/**
 * Oyu — үйлену той on white paper in navy ink and gold. The couple's names
 * under a big photo, fine golden pen flourishes that draw
 * themselves, a gold rosette turning slowly behind the headline, the whole
 * month as a calendar with the day ringed by a hand-drawn heart, and a
 * programme that steps left and right along a navy line. Names and headings
 * in Bad Script, the rest in Spectral small caps. Kazakh and Mongolian.
 * Every section enters in its own way: verse written by pen, calendar days
 * popping up one by one, a line drawn down the programme, the venue opening
 * in a circle, the couple leaning in, gallery flips, unfolding info cards.
 */
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Wedding } from "@/lib/supabase";
import FloatingMusic from "../FloatingMusic";
import Lightbox from "../Lightbox";
import { RevealWords, rv } from "../motion";
import { buildInvite, monthMatrix, pad2, SECTION_IDS as S, WEEK_SHORT, type Lang } from "../kit/data";
import { useRsvp, useWishes, WISH_MAX } from "../kit/guests";
import { LiveCountdown, StaticCss } from "../kit/static";
import { HeroPhoto } from "../kit/hero";
import { FooterNote } from "../kit/footer";
import { EM, fitFont } from "../kit/fit";
import { burstConfetti, CanvasFx } from "../kit/canvas";
import { Flourish, FLOURISH_CSS } from "../kit/flourish";
import { PaymentLock, TopDock } from "../kit/nav";

const PAPER = "#FFFFFF";
const SOFT = "#F6F7FA";
const NAVY = "#2A3558";
const INK = "#16171C";
const MUTED = "#5C6072";
const GOLD = "#C9A04A";
const GOLD_TEXT = "#8F6B1F";
const PEN = "#B58A35"; // fine gold lines
const LINE = "rgba(42,53,88,0.18)";
const OFF = "#C9CDD8";

const SCRIPT = "'Bad Script', cursive";
const AMP = "'Great Vibes', 'Bad Script', cursive"; // only for the "&"
const CAPS = "'Spectral SC', 'Cormorant SC', Georgia, serif";
const SERIF = "'Cormorant Garamond', Georgia, serif";

const FONTS =
  "@import url('https://fonts.googleapis.com/css2?family=Bad+Script&family=Great+Vibes&family=Spectral+SC:wght@500;600;700&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&display=swap');" +
  FLOURISH_CSS +
  // ornaments draw themselves; the rosette turns
  ".oyu-draw { stroke-dasharray: 1 1.2; transition: stroke-dashoffset 1.9s cubic-bezier(0.45, 0, 0.2, 1) var(--dd, 0ms); }" +
  "[data-reveal]:not([data-shown]) .oyu-draw { stroke-dashoffset: 1.1; }" +
  ".oyu-fill { transform-box: fill-box; transform-origin: center; transition: opacity 0.8s ease 1s, transform 0.9s cubic-bezier(0.3, 1.4, 0.5, 1) 1s; }" +
  "[data-reveal]:not([data-shown]) .oyu-fill { opacity: 0; transform: scale(0.4); }" +
  "@keyframes oyu-turn { to { rotate: 360deg; } }" +
  ".oyu-turn { animation: oyu-turn 90s linear infinite; }" +
  "@media (prefers-reduced-motion: reduce) { .oyu-draw, .oyu-fill, .oyu-turn { animation: none !important; transition: none !important; stroke-dashoffset: 0 !important; opacity: 1 !important; transform: none !important; } }";

const nums: CSSProperties = { fontVariantNumeric: "lining-nums tabular-nums" };
const caps: CSSProperties = { fontFamily: CAPS, fontWeight: 600, letterSpacing: "0.1em" };
const label: CSSProperties = { fontFamily: CAPS, fontSize: 13, fontWeight: 700, letterSpacing: "0.16em", color: GOLD_TEXT };

/** Words the shared texts don't have. */
const WORDS: Record<Lang, { year: string }> = { kk: { year: "жыл" }, mn: { year: "" } };

/** One gold gradient for every ornament (defined once). */
function GoldDefs() {
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      <defs>
        <linearGradient id="oyu-gold" x1="-64" y1="0" x2="64" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#B8862F" />
          <stop offset="0.5" stopColor="#EACB7C" />
          <stop offset="1" stopColor="#B8862F" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/* ─── Rosette: eight horn pairs round a small diamond, turning slowly ─── */
const PETAL =
  "M0 -14 C8 -26 24 -30 30 -20 C35 -11 27 -3 21 -7 C16 -10 19 -16 23 -14 M0 -14 C-8 -26 -24 -30 -30 -20 C-35 -11 -27 -3 -21 -7 C-16 -10 -19 -16 -23 -14";
function Rosette({ size = 320, opacity = 0.14, className = "" }: { size?: number; opacity?: number; className?: string }) {
  return (
    <svg aria-hidden viewBox="-64 -64 128 128" width={size} height={size} className={`pointer-events-none oyu-turn ${className}`} style={{ opacity }}>
      {Array.from({ length: 8 }, (_, k) => (
        <g key={k} transform={`rotate(${k * 45}) translate(0 -8)`}>
          <path d={PETAL} fill="none" stroke="url(#oyu-gold)" strokeWidth={2.6} strokeLinecap="round" />
          <path d="M0 -34 C5 -40 5 -46 0 -52 C-5 -46 -5 -40 0 -34Z" fill="url(#oyu-gold)" />
        </g>
      ))}
      <circle r={10} fill="none" stroke="url(#oyu-gold)" strokeWidth={2.4} />
      <path d="M0 -6 L6 0 L0 6 L-6 0Z" fill="url(#oyu-gold)" />
    </svg>
  );
}

/** Two gold rings, one through the other. */
function Rings({ width = 88 }: { width?: number }) {
  return (
    <svg aria-hidden viewBox="0 0 100 56" width={width} height={(width * 56) / 100} className="mx-auto block overflow-visible">
      <ellipse cx={38} cy={30} rx={24} ry={19} fill="none" stroke="url(#oyu-gold)" strokeWidth={5} pathLength={1} className="oyu-draw" />
      <ellipse cx={62} cy={26} rx={24} ry={19} fill="none" stroke="url(#oyu-gold)" strokeWidth={5} pathLength={1} className="oyu-draw" style={{ ["--dd" as string]: "300ms" } as CSSProperties} />
      <path d="M62 7 l3 -5 l3 5 l-3 3Z" fill="#FFFFFF" stroke="url(#oyu-gold)" strokeWidth={1.2} className="oyu-fill" />
    </svg>
  );
}

/** Hand-drawn heart round the wedding day. */
const HEART = "M20 35 C9 26 3 18 6 11 C9 4 18 3 20 11 C22 3 31 4 34 11 C37 18 31 26 20 35Z";

function Head({ title, colon = true }: { title: string; colon?: boolean }) {
  return (
    <h2 {...rv("write")} className="mb-8 px-6 text-center" style={{ fontFamily: SCRIPT, fontSize: fitFont(title + (colon ? ":" : ""), "clamp(34px, 10vw, 42px)", EM.badScript + 0.04), lineHeight: 1.2, color: NAVY }}>
      {title}
      {colon ? ":" : ""}
    </h2>
  );
}

function NavyButton({ href, children, external }: { href: string; children: ReactNode; external?: boolean }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 transition-transform active:scale-[0.97]"
      style={{ ...caps, ...nums, fontSize: 14, color: "#FFFFFF", background: NAVY, boxShadow: "0 14px 26px -14px rgba(28,37,65,0.75)" }}
    >
      {children}
    </a>
  );
}

export default function Oyu({ wedding, defaultLang = "kk" }: { wedding: Wedding; defaultLang?: Lang }) {
  // The language is chosen on the opening screen (WeddingLanguageGate).
  const inv = buildInvite(wedding, defaultLang, "man");
  const t = inv.t;
  const [view, setView] = useState<number | null>(null);
  const rsvpBox = useRef<HTMLDivElement>(null);
  const rsvp = useRsvp(inv.id, inv.lang, inv.kind, () => burstConfetti([GOLD, "#EACB7C", NAVY, "#9DB1D6"], rsvpBox.current));
  const wishes = useWishes(inv.id, inv.lang, inv.kind);
  const [showAll, setShowAll] = useState(false);
  const n = inv.gallery.length;
  const wide = (i: number) => i % 3 === 0 || (i % 3 === 1 && i === n - 1);
  const field: CSSProperties = { fontFamily: SERIF, fontSize: 19, fontWeight: 500, color: INK, background: PAPER, borderBottom: `1px solid ${NAVY}` };
  const dateScript = inv.date ? [inv.dateLong, WORDS[inv.lang].year].filter(Boolean).join(" ") : "";

  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ background: PAPER, color: INK, fontFamily: SERIF }}>
      <StaticCss css={FONTS} />
      <GoldDefs />
      {inv.locked && <PaymentLock text={t.locked} font={CAPS} />}
      <FloatingMusic src={inv.song} color="#FFFFFF" background={NAVY} />
      <TopDock items={inv.sections} theme={{ background: "rgba(255,255,255,0.88)", color: MUTED, activeBackground: NAVY, activeColor: "#FFFFFF", border: "rgba(255,255,255,0.95)", font: CAPS, shadow: "0 10px 26px -16px rgba(28,37,65,0.45)" }} />

      {/* ─── HERO: big photo, then the names ─── */}
      <header id={S.hero} className="relative overflow-hidden pb-24 text-center">
        <HeroPhoto src={inv.mainPhoto} fallback={SOFT} fade fadeHeight={30} />
        <div className="relative px-4 pt-8">
          <div aria-hidden className="pointer-events-none absolute left-1/2 top-[-80px] -translate-x-1/2">
            <Rosette size={300} opacity={0.16} />
          </div>
          <h1 className="relative hero-in" style={{ fontFamily: SCRIPT, fontSize: fitFont(inv.coupleLine, "clamp(34px, 10vw, 46px)", EM.badScript + 0.04, 40), lineHeight: 1.2, color: NAVY, ["--d" as string]: "200ms" }}>
            {inv.names[0]}
            {inv.names[1] && (
              <>
                <span style={{ fontFamily: AMP, color: GOLD, margin: "0 0.25em" }}>&amp;</span>
                {inv.names[1]}
              </>
            )}
          </h1>
          {inv.date && (
            <p className="relative mt-5 hero-in" style={{ ...caps, ...nums, fontSize: 16, letterSpacing: "0.22em", color: INK, ["--d" as string]: "400ms" }}>
              {inv.dots}
            </p>
          )}
        </div>
      </header>

      {/* ─── INVITATION: verse, address to the guests, rings ─── */}
      <section id={S.invite} className="relative px-6 pb-14 pt-4 text-center scroll-mt-20">
        {inv.poem && (
          <p className="mx-auto mb-10 max-w-[380px]" style={{ fontFamily: SCRIPT, fontSize: 23, lineHeight: 1.55, color: NAVY }}>
            {inv.poem.split("\n").map((l, i) => (
              <span key={i} {...rv("write", i * 700)} className="block">{l}</span>
            ))}
          </p>
        )}
        <div className="mx-auto max-w-[400px]">
          {inv.invitation.split("\n").map((line, i) => (
            <RevealWords key={i} as="p" text={line} className={i ? "mt-4" : ""} style={{ ...caps, fontSize: 17.5, lineHeight: 1.7, letterSpacing: "0.08em", color: i ? MUTED : INK }} />
          ))}
        </div>
        <div {...rv("pop")} className="mt-9">
          <Rings />
        </div>
        {inv.organizer && (
          <div {...rv("float")} className="mt-9">
            <p style={{ ...caps, fontSize: 16, letterSpacing: "0.14em", color: INK }}>{t.hosts}:</p>
            <p className="mt-1" style={{ fontFamily: SCRIPT, fontSize: fitFont(inv.organizer, "34px", EM.badScript + 0.04, 56), lineHeight: 1.25, color: NAVY }}>{inv.organizer}</p>
          </div>
        )}
      </section>

      {/* ─── DATE: the whole month, the day in a heart ─── */}
      {inv.date && (
        <section id={S.date} className="relative py-12 text-center scroll-mt-20" style={{ background: SOFT }}>
          <div {...rv("drop")}>
            <Flourish color={PEN} kind="wings" />
          </div>
          <p {...rv("float")} className="mt-7" style={{ ...caps, fontSize: 17, letterSpacing: "0.16em", color: INK }}>{t.date}:</p>
          <p {...rv("write", 200)} className="mt-1 px-5" style={{ ...nums, fontFamily: SCRIPT, fontSize: fitFont(dateScript, "34px", EM.badScript, 40), lineHeight: 1.3, color: NAVY }}>{dateScript}</p>
          <div {...rv("cascade", 100)} className="mx-auto mt-7 grid max-w-[380px] grid-cols-7 gap-y-1.5 px-4">
            {WEEK_SHORT[inv.lang].map((d, i) => (
              <span key={d} className="pb-2" style={{ ["--i" as string]: i, fontFamily: CAPS, fontSize: 13, fontWeight: 700, letterSpacing: "0.04em", color: INK }}>{d}</span>
            ))}
            {monthMatrix(inv.date.year, inv.date.month).map((d, i) => {
              const on = d === inv.date!.day;
              return (
                <span key={i} className="relative flex h-10 items-center justify-center" style={{ ["--i" as string]: i + 7, ...nums, fontFamily: SERIF, fontSize: 20, fontWeight: on ? 700 : 600, color: d ? INK : "transparent" }}>
                  {on && (
                    <svg aria-hidden viewBox="0 0 40 38" className="absolute left-1/2 top-1/2 h-[50px] w-[52px] -translate-x-1/2 -translate-y-1/2 overflow-visible">
                      <path d={HEART} pathLength={1} className="oyu-draw" style={{ ["--dd" as string]: "1300ms" } as CSSProperties} fill="none" stroke={NAVY} strokeWidth={1.3} strokeLinecap="round" />
                      <path d={HEART} pathLength={1} className="oyu-draw" style={{ ["--dd" as string]: "1600ms" } as CSSProperties} transform="translate(0.8 -0.6) rotate(4 20 20)" fill="none" stroke={NAVY} strokeWidth={0.9} strokeLinecap="round" opacity={0.7} />
                    </svg>
                  )}
                  <span className="relative">{d ?? "·"}</span>
                </span>
              );
            })}
          </div>
          {inv.date.time && (
            <div {...rv("pop")} className="mt-8">
              <p style={{ ...caps, fontSize: 16, letterSpacing: "0.14em", color: INK }}>{t.startsAt}:</p>
              <p className="mt-2 flex items-center justify-center gap-5" style={{ ...caps, ...nums, fontSize: 26, letterSpacing: "0.12em", color: INK }}>
                <span className="h-px w-16" style={{ background: INK }} />
                {inv.date.time}
                <span className="h-px w-16" style={{ background: INK }} />
              </p>
            </div>
          )}
          <LiveCountdown date={inv.date?.date}>
            {(cd) => cd && cd.state !== "past" && (
              <div className="mt-10 px-5">
                <p {...rv("write")} style={{ fontFamily: SCRIPT, fontSize: 30, lineHeight: 1.2, color: NAVY }}>{cd.state === "today" ? t.today : `${t.countdown}:`}</p>
                {cd.state === "before" && (
                  <div {...rv("flips")} className="mx-auto mt-5 grid max-w-[360px] grid-cols-4" style={{ ["--st" as string]: "160ms" }}>
                    {cd.parts.map((v, i) => (
                      <div key={i} className="flex flex-col items-center gap-1 py-1" style={{ ["--i" as string]: i, borderLeft: i ? `1px solid ${GOLD}` : undefined }}>
                        <span style={{ ...nums, fontFamily: SERIF, fontWeight: 600, fontSize: 42, lineHeight: 1, color: NAVY }}>{i ? pad2(v) : v}</span>
                        <span style={{ fontFamily: CAPS, fontSize: 12.5, fontWeight: 600, letterSpacing: "0.06em", color: MUTED }}>{t.units[i]}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </LiveCountdown>
        </section>
      )}

      {/* ─── PROGRAM: steps left and right along a navy line ─── */}
      {inv.has.program && (
        <section id={S.program} className="relative py-14 scroll-mt-20">
          <Head title={t.programFull} />
          <div className="relative mx-auto max-w-[400px] px-4">
            <span aria-hidden {...rv("grow")} className="absolute left-[calc(50%-1px)] top-2 bottom-2 w-[2px]" style={{ background: NAVY }} />
            {inv.program.map((p, i) => {
              const right = i % 2 === 0;
              const text = (
                <div className={right ? "pl-4 text-left" : "pr-4 text-right"}>
                  <p style={{ ...nums, fontFamily: SCRIPT, fontSize: 30, lineHeight: 1.1, color: NAVY }}>{p.time || "—"}</p>
                  <p className="mt-1" style={{ ...caps, fontSize: 15.5, fontWeight: 700, letterSpacing: "0.06em", lineHeight: 1.35, color: INK }}>{p.title}</p>
                </div>
              );
              return (
                <div key={i} {...rv(right ? "right" : "left", i * 80)} className="relative grid grid-cols-[1fr_20px_1fr] items-center py-5">
                  <div>{right ? null : text}</div>
                  <span className="relative z-[1] mx-auto block h-4 w-4 rounded-full" style={{ background: NAVY, boxShadow: `0 0 0 4px ${PAPER}` }} />
                  <div>{right ? text : null}</div>
                </div>
              );
            })}
          </div>
          <div {...rv("drop")} className="mt-10">
            <Flourish color={PEN} kind="swirl" />
          </div>
        </section>
      )}

      {/* ─── VENUE ─── */}
      {inv.has.venue && (
        <section id={S.venue} className="relative py-12 text-center scroll-mt-20" style={{ background: SOFT }}>
          {inv.venuePhoto && (
            <div {...rv("unveil")} className="px-6">
              <img src={inv.venuePhoto} alt="" loading="lazy" className="mx-auto block aspect-[3/4] w-full max-w-[380px] rounded-[10px] object-cover" />
            </div>
          )}
          <div className={inv.venuePhoto ? "mt-10" : ""}>
            <Head title={t.venue} />
          </div>
          {inv.venueName && <p {...rv("float")} className="-mt-3 px-6" style={{ ...caps, fontSize: 21, fontWeight: 700, letterSpacing: "0.08em", lineHeight: 1.35, color: INK }}>«{inv.venueName}»</p>}
          {inv.venueAddress && <p {...rv("float", 150)} className="mt-2 px-8" style={{ fontFamily: SERIF, fontSize: 19, fontWeight: 500, lineHeight: 1.5, color: MUTED }}>{inv.venueAddress}</p>}
          {inv.location.mapsUrl && (
            <div {...rv("pop", 150)} className="mt-8">
              <NavyButton href={inv.location.mapsUrl} external>{t.route} →</NavyButton>
            </div>
          )}
        </section>
      )}

      {/* ─── COUPLE ─── */}
      {inv.has.couple && (
        <section id={S.couple} className="relative py-14 text-center scroll-mt-20">
          <Head title={t.couple} colon={false} />
          {inv.couple.length === 0 && <Rings />}
          <div className="mx-auto grid max-w-[420px] grid-cols-2 gap-4 px-5">
            {inv.couple.map((p, i) => (
              <figure key={i} {...rv(i % 2 ? "tilt-right" : "tilt-left", i * 140)} className={i ? "mt-10" : ""}>
                <div className="overflow-hidden rounded-[10px]" style={{ aspectRatio: "3 / 4" }}>
                  {p.photo ? <img src={p.photo} alt={p.name} loading="lazy" className="h-full w-full object-cover" /> : <div className="h-full w-full" style={{ background: SOFT }} />}
                </div>
                <figcaption className="mt-3">
                  <p style={{ fontFamily: SCRIPT, fontSize: fitFont(p.name, "26px", EM.badScript + 0.04, 64, 2), lineHeight: 1.2, color: NAVY }}>{p.name}</p>
                  {p.link && (
                    <a href={p.link} target="_blank" rel="noopener noreferrer" className="mt-0.5 inline-block" style={{ fontFamily: CAPS, fontSize: 13.5, fontWeight: 600, color: GOLD_TEXT }}>
                      {p.handle}
                    </a>
                  )}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* ─── GALLERY ─── */}
      {inv.has.gallery && (
        <section id={S.gallery} className="relative py-14 scroll-mt-20">
          <Head title={t.galleryTitle} colon={false} />
          <div className="grid grid-cols-2 gap-2 px-4">
            {inv.gallery.map((src, i) => (
              <button key={i} type="button" onClick={() => setView(i)} {...rv("flips")} className={`block ${wide(i) ? "col-span-2" : ""}`} style={{ ["--rv-delay" as string]: `${i % 3 === 2 ? 160 : 0}ms` }}>
                <img src={src} alt="" loading="lazy" className={`block w-full rounded-[8px] object-cover ${wide(i) ? "aspect-[4/3]" : "aspect-[3/4]"}`} />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* ─── INFO ─── */}
      {inv.has.info && (
        <section id={S.info} className="relative py-14 text-center scroll-mt-20" style={{ background: SOFT }}>
          <Head title={t.infoTitle} />
          <div className="mx-auto max-w-[400px] px-6">
            {inv.info.map((it, i) => (
              <div key={i} {...rv("unfold", i * 120)} className="py-5" style={i ? { borderTop: `1px solid ${LINE}` } : undefined}>
                <p style={label}>{it.title}</p>
                <p className="mt-1.5" style={{ fontFamily: SERIF, fontSize: 19, fontWeight: 500, lineHeight: 1.55, color: INK }}>{it.text}</p>
              </div>
            ))}
          </div>
          {inv.tel && (
            <div {...rv("pop", 150)} className="mt-8">
              <NavyButton href={inv.tel}>☎ {inv.phone}</NavyButton>
            </div>
          )}
        </section>
      )}

      {/* ─── RSVP ─── */}
      <section id={S.rsvp} className="relative py-14 scroll-mt-20">
        <div {...rv("drop")}>
          <Flourish color={PEN} kind="knot" />
        </div>
        <p {...rv("float")} className="mx-auto mt-7 max-w-[400px] px-6 text-center" style={{ ...caps, fontSize: 17, lineHeight: 1.6, letterSpacing: "0.08em", color: INK }}>
          {t.rsvpHint}
        </p>
        <div ref={rsvpBox} {...rv("float", 150)} className="mx-auto mt-8 max-w-[400px] px-6">
          {rsvp.done ? (
            <div className="py-6 text-center">
              <Rings width={80} />
              <p className="mt-4" style={{ fontFamily: SCRIPT, fontSize: 40, lineHeight: 1.2, color: NAVY }}>{rsvp.t.thanks}</p>
              <p className="mt-1" style={{ fontFamily: SERIF, fontSize: 19, color: MUTED }}>{rsvp.t.received}</p>
              <button type="button" onClick={rsvp.again} className="mt-5" style={label}>{rsvp.t.another}</button>
            </div>
          ) : (
            <>
              <div role="radiogroup">
                {rsvp.t.options.map((o) => {
                  const on = rsvp.status === o.value;
                  return (
                    <button key={o.value} type="button" role="radio" aria-checked={on} onClick={() => rsvp.setStatus(o.value)} className="flex w-full items-center gap-4 py-3 text-left">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors duration-300" style={{ border: `1.5px solid ${NAVY}` }}>
                        <span className="block h-3 w-3 rounded-full transition-transform duration-300" style={{ background: NAVY, transform: `scale(${on ? 1 : 0})` }} />
                      </span>
                      <span style={{ ...caps, fontSize: 17, fontWeight: 700, letterSpacing: "0.08em", color: on ? NAVY : INK }}>{o.label}</span>
                    </button>
                  );
                })}
              </div>
              {rsvp.status && <p className="mt-1 pl-10 italic" style={{ fontFamily: SERIF, fontSize: 18, color: MUTED }}>{rsvp.t.options.find((o) => o.value === rsvp.status)?.desc}</p>}
              <label className="mt-7 block" style={label}>
                {rsvp.t.name}
                <input
                  value={rsvp.name}
                  onChange={(e) => rsvp.setName(e.target.value)}
                  placeholder={rsvp.t.namePlaceholder}
                  className="mt-2 block w-full bg-transparent px-1 py-2.5 text-center outline-none placeholder:text-[rgba(92,96,114,0.5)]"
                  style={{ ...field, letterSpacing: 0 }}
                />
              </label>
              {rsvp.error && <p className="mt-3 text-center text-[14px] text-red-700">{rsvp.error}</p>}
              <button
                type="button"
                onClick={rsvp.submit}
                disabled={!rsvp.canSubmit}
                className="mt-8 w-full rounded-full py-4 transition-colors duration-300"
                style={{ ...caps, fontSize: 15, color: "#FFFFFF", background: rsvp.canSubmit || rsvp.loading ? NAVY : OFF }}
              >
                {rsvp.loading ? rsvp.t.sending : rsvp.t.send}
              </button>
            </>
          )}
        </div>
      </section>

      {/* ─── WISHES ─── */}
      <section id={S.wishes} className="relative py-14 scroll-mt-20" style={{ background: SOFT }}>
        <Head title={t.wishesTitle} colon={false} />
        <div className="mx-auto max-w-[420px] space-y-3 px-5">
          {wishes.list.length === 0 && (
            <p {...rv("pop")} className="rounded-[12px] px-6 py-7 text-center italic" style={{ fontFamily: SERIF, fontSize: 19, color: MUTED, border: `1px dashed ${NAVY}` }}>
              {wishes.t.empty}
            </p>
          )}
          {(showAll ? wishes.list : wishes.list.slice(0, 4)).map((m, i) => (
            <figure key={m.id} {...rv(i % 2 ? "tilt-right" : "tilt-left", Math.min(i, 3) * 90)} className="relative rounded-[12px] px-6 pt-5 pb-4" style={{ background: PAPER, boxShadow: "0 16px 32px -26px rgba(28,37,65,0.45)" }}>
              <p className="whitespace-pre-line break-words" style={{ fontFamily: SERIF, fontSize: 19, fontWeight: 500, lineHeight: 1.5, color: INK }}>{m.message}</p>
              <figcaption className="mt-3 flex items-center justify-between gap-3">
                <span style={{ fontFamily: SCRIPT, fontSize: 19, color: NAVY }}>{m.sender_name}</span>
                <span className="shrink-0" style={{ fontFamily: CAPS, fontSize: 12.5, fontWeight: 600, color: MUTED }}>{wishes.date(m.created_at)}</span>
              </figcaption>
            </figure>
          ))}
          {wishes.list.length > 4 && (
            <button type="button" onClick={() => setShowAll((v) => !v)} className="block w-full pt-2 text-center underline underline-offset-4" style={{ ...caps, fontSize: 14, color: NAVY }}>
              {showAll ? wishes.t.less : wishes.t.more(wishes.list.length - 4)}
            </button>
          )}
        </div>

        <div {...rv("float")} className="mx-auto mt-10 max-w-[420px] px-6">
          <input
            value={wishes.name}
            onChange={(e) => wishes.setName(e.target.value)}
            placeholder={wishes.t.namePlaceholder}
            aria-label={wishes.t.name}
            className="w-full bg-transparent px-1 py-3 outline-none placeholder:text-[rgba(92,96,114,0.55)]"
            style={{ ...field, background: "transparent" }}
          />
          <textarea
            value={wishes.text}
            onChange={(e) => wishes.setText(e.target.value)}
            placeholder={wishes.t.messagePlaceholder}
            aria-label={wishes.t.message}
            rows={3}
            maxLength={WISH_MAX}
            className="mt-2 w-full resize-none bg-transparent px-1 py-3 outline-none placeholder:text-[rgba(92,96,114,0.55)]"
            style={{ ...field, background: "transparent" }}
          />
          <div className="mt-4 flex items-center justify-between gap-3">
            <span style={{ ...nums, fontFamily: CAPS, fontSize: 13, fontWeight: 600, color: wishes.error ? "#B4232F" : MUTED }}>
              {wishes.error || (wishes.sent ? wishes.t.sent : `${wishes.text.length}/${WISH_MAX}`)}
            </span>
            <button type="button" onClick={wishes.submit} disabled={!wishes.canSubmit} className="rounded-full px-7 py-3 transition-colors duration-300" style={{ ...caps, fontSize: 14, color: "#FFFFFF", background: wishes.canSubmit || wishes.loading ? NAVY : OFF }}>
              {wishes.loading ? wishes.t.sending : wishes.t.send}
            </button>
          </div>
        </div>
      </section>

      {/* ─── FOOTER: the rosette again, a last line in ink ─── */}
      <footer className="relative overflow-hidden px-6 pt-16 pb-28 text-center">
        <CanvasFx kind="dust" colors={["#EACB7C", "#C9A04A", "#9DB1D6"]} density={0.5} />
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-6 -translate-x-1/2">
          <Rosette size={300} opacity={0.12} />
        </div>
        <div className="relative">
          <div {...rv("drop")}>
            <Flourish color={PEN} kind="wings" />
          </div>
          <p {...rv("write", 200)} className="mx-auto mt-8 max-w-[360px]" style={{ fontFamily: SCRIPT, fontSize: 34, lineHeight: 1.3, color: NAVY }}>{t.footer}</p>
          {inv.organizer && <p className="mt-4" style={{ ...caps, fontSize: 16, letterSpacing: "0.14em", color: INK }}>{t.withLove}, {inv.organizer}</p>}
          <FooterNote
            t={t}
            className="mx-auto mt-10 max-w-[320px]"
            theme={{
              color: INK,
              muted: MUTED,
              accent: NAVY,
              line: LINE,
              font: CAPS,
              display: SCRIPT,
              displayStyle: { fontSize: 30, color: NAVY },
              button: { background: NAVY, color: "#FFFFFF", borderRadius: 999, fontVariantNumeric: "lining-nums" },
            }}
          />
        </div>
      </footer>

      {view !== null && <Lightbox urls={inv.gallery} index={view} onClose={() => setView(null)} onIndex={setView} closeLabel={t.close} />}
    </div>
  );
}
