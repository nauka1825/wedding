"use client";

/**
 * Көбелек — қыз ұзату, light and playful. Lilac and lavender paper with
 * blush and a deep plum ink; butterflies drift across the page (canvas),
 * rest on the photos and mark the day in the calendar, their wings opening
 * and closing. The bride's name in bold Lora italic with a looping flight
 * trail under it; Golos Text for the body. Kazakh only.
 */
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Wedding } from "@/lib/supabase";
import FloatingMusic from "../FloatingMusic";
import Lightbox from "../Lightbox";
import { rv, RevealWords } from "../motion";
import { buildInvite, goTo, monthMatrix, pad2, SECTION_IDS as S, WEEK_SHORT } from "../kit/data";
import { useRsvp, useWishes, WISH_MAX } from "../kit/guests";
import { LiveCountdown, StaticCss } from "../kit/static";
import { HeroPhoto } from "../kit/hero";
import { FooterNote } from "../kit/footer";
import { EM, fitFont } from "../kit/fit";
import { burstConfetti, CanvasFx } from "../kit/canvas";
import { PaymentLock, useScrolledPast } from "../kit/nav";

const LILAC = "#F4EFFA";
const LILAC_DEEP = "#E9DFF6";
const WHITE = "#FFFFFF";
const LAVENDER = "#C9B5E8";
const VIOLET = "#7350AE";
const PLUM = "#4A2C63";
const BLUSH = "#F2C6D6";
const INK = "#2F2140";
const MUTED = "#66587A";
const LINE = "rgba(115,80,174,0.22)";
const OFF = "#CFC4DE";
const NIGHT = "#2E1B40";
const NIGHT_TEXT = "#F6F0FC";

const DISPLAY = "'Lora', Georgia, serif";
const SANS = "'Golos Text', system-ui, sans-serif";
const FONTS =
  "@import url('https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,600;1,600;1,700&family=Golos+Text:wght@400;500;600&display=swap');" +
  // wings snap shut and open again, then rest
  "@keyframes kob-flap { 0%, 100% { transform: scaleX(1); } 10% { transform: scaleX(0.22); } 20% { transform: scaleX(1); } 30% { transform: scaleX(0.4); } 40% { transform: scaleX(1); } }" +
  ".kob-l, .kob-r { transform-box: fill-box; animation: kob-flap var(--fs, 3.2s) ease-in-out var(--fd, 0s) infinite; }" +
  ".kob-l { transform-origin: 100% 50%; } .kob-r { transform-origin: 0% 50%; }" +
  // the flight trail under the name draws itself
  "@keyframes kob-draw { from { stroke-dashoffset: 1.1; } }" +
  ".kob-draw-in { stroke-dasharray: 1 1.2; animation: kob-draw 2s cubic-bezier(0.45, 0, 0.2, 1) var(--dd, 0ms) both; }" +
  "@keyframes kob-land { from { opacity: 0; transform: translate(-30px, 12px) rotate(-20deg) scale(0.6); } }" +
  ".kob-land { transform-box: fill-box; transform-origin: center; animation: kob-land 1.2s cubic-bezier(0.2, 0.8, 0.2, 1) var(--dd, 0ms) both; }" +
  "@media (prefers-reduced-motion: reduce) { .kob-l, .kob-r, .kob-draw-in, .kob-land { animation: none !important; stroke-dashoffset: 0 !important; } }";

const nums: CSSProperties = { fontVariantNumeric: "lining-nums tabular-nums" };
const caps: CSSProperties = { fontFamily: SANS, fontSize: 11, fontWeight: 600, letterSpacing: "0.24em", textTransform: "uppercase" };
const glass: CSSProperties = { background: "rgba(255,255,255,0.78)", border: "1px solid rgba(255,255,255,0.95)", backdropFilter: "blur(10px)", boxShadow: "0 24px 50px -32px rgba(74,44,99,0.55)" };
const band = `linear-gradient(180deg, ${LILAC} 0%, ${LILAC_DEEP} 16%, ${LILAC_DEEP} 84%, ${LILAC} 100%)`;
const PHONE_ICON = "M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1l-2.2 2.2Z";

/** Wing gradients shared by every butterfly on the page (defined once). */
function WingDefs() {
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      <defs>
        <linearGradient id="kob-up" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#EEE4FA" />
          <stop offset="1" stopColor="#9673CC" />
        </linearGradient>
        <linearGradient id="kob-lo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FBDDE8" />
          <stop offset="1" stopColor="#E08DAE" />
        </linearGradient>
      </defs>
    </svg>
  );
}

const WING_UP = "M0 -2 C-6 -20 -26 -26 -30 -14 C-33 -4 -20 2 0 0Z";
const WING_LO = "M0 1 C-14 2 -24 10 -20 19 C-16 26 -6 18 0 3Z";

/** A resting butterfly whose wings open and close now and then. */
function Butterfly({ size = 48, speed = 3.2, delay = 0, body = PLUM, className = "", style }: { size?: number; speed?: number; delay?: number; body?: string; className?: string; style?: CSSProperties }) {
  const v = { ["--fs" as string]: `${speed}s`, ["--fd" as string]: `${delay}s` } as CSSProperties;
  const wings = (
    <>
      <path d={WING_UP} fill="url(#kob-up)" />
      <path d={WING_LO} fill="url(#kob-lo)" />
      <circle cx={-17} cy={-13} r={2.4} fill="#FFFFFF" opacity={0.75} />
    </>
  );
  return (
    <svg aria-hidden viewBox="-34 -28 68 52" width={size} height={(size * 52) / 68} className={`overflow-visible ${className}`} style={style}>
      <g className="kob-l" style={v}>{wings}</g>
      <g className="kob-r" style={v}>
        <g transform="scale(-1 1)">{wings}</g>
      </g>
      <path d="M0 -8 C1 -2 1 8 0 14" stroke={body} strokeWidth={2.6} strokeLinecap="round" />
      <path d="M0 -8 C-2 -14 -5 -18 -8 -19 M0 -8 C2 -14 5 -18 8 -19" stroke={body} strokeWidth={1} fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** A dashed, looping flight trail ending in a small butterfly. */
function Trail({ delay = 0 }: { delay?: number }) {
  const d = "M6 30 C40 12 70 36 100 25 C124 16 120 3 109 7 C98 11 104 28 128 30 C160 33 186 18 214 18";
  return (
    <svg aria-hidden viewBox="0 0 250 44" width={220} className="mx-auto block overflow-visible">
      <defs>
        <mask id="kob-trail">
          <path d={d} pathLength={1} className="kob-draw-in" style={{ ["--dd" as string]: `${delay}ms` } as CSSProperties} fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
        </mask>
      </defs>
      <path d={d} mask="url(#kob-trail)" fill="none" stroke={VIOLET} strokeWidth={1.4} strokeLinecap="round" strokeDasharray="1 6" />
      <g className="kob-land" style={{ ["--dd" as string]: `${delay + 1500}ms` } as CSSProperties}>
        <g transform="translate(214 -2) rotate(24 15 11)">
          <Butterfly size={30} speed={2.6} delay={0.4} />
        </g>
      </g>
    </svg>
  );
}

function Head({ kicker, title }: { kicker?: string; title: string }) {
  return (
    <div className="mb-10 px-6 text-center">
      <div {...rv("zoom")} className="flex justify-center">
        <Butterfly size={34} speed={3.6} delay={(title.length % 5) * 0.45} />
      </div>
      {kicker && <p {...rv("fade", 80)} className="mt-3" style={{ ...caps, color: VIOLET }}>{kicker}</p>}
      <RevealWords as="h2" text={title} style={{ fontFamily: DISPLAY, fontStyle: "italic", fontWeight: 700, fontSize: fitFont(title, "clamp(30px, 8.6vw, 38px)", EM.loraItalicBold), lineHeight: 1.12, color: PLUM, marginTop: 10 }} />
    </div>
  );
}

function Button({ href, children, external }: { href: string; children: ReactNode; external?: boolean }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 transition-transform active:scale-[0.97]"
      style={{ ...caps, fontSize: 11.5, color: WHITE, background: `linear-gradient(135deg, ${VIOLET} 0%, ${PLUM} 100%)`, boxShadow: "0 14px 28px -14px rgba(74,44,99,0.8)" }}
    >
      {children}
    </a>
  );
}

const field: CSSProperties = { fontFamily: SANS, fontSize: 16, color: INK, background: "rgba(255,255,255,0.9)", border: `1px solid ${LINE}` };

export default function Kobelek({ wedding }: { wedding: Wedding; defaultLang?: "kk" | "mn" }) {
  const inv = buildInvite(wedding, "kk", "akhbosaga");
  const t = inv.t;
  const [view, setView] = useState<number | null>(null);
  const rsvpBox = useRef<HTMLDivElement>(null);
  const rsvp = useRsvp(inv.id, inv.lang, inv.kind, () => burstConfetti([LAVENDER, BLUSH, VIOLET, WHITE], rsvpBox.current));
  const wishes = useWishes(inv.id, inv.lang, inv.kind);
  const [showAll, setShowAll] = useState(false);
  const scrolled = useScrolledPast();
  const [menu, setMenu] = useState(false);
  const heroName = inv.kind === "uzatu" ? inv.names[0] : inv.coupleLine;
  const flyFx = ["#D9C8F2", "#B79BE0", "#F6CADB", "#EFA9C4", PLUM];
  // two staggered columns, keeping each photo's index for the lightbox
  const cols = [0, 1].map((c) => inv.gallery.map((src, i) => ({ src, i })).filter((g) => g.i % 2 === c));
  const jump = (id: string) => {
    setMenu(false);
    goTo(id);
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ background: LILAC, color: INK, fontFamily: SANS }}>
      <StaticCss css={FONTS} />
      <WingDefs />
      {inv.locked && <PaymentLock text={t.locked} font={DISPLAY} />}
      <FloatingMusic src={inv.song} color={WHITE} background={VIOLET} />

      {/* ─── Menu button + sheet (after the hero) ─── */}
      <button
        type="button"
        onClick={() => setMenu(true)}
        aria-label={t.menu}
        className="fixed top-4 z-40 flex h-11 w-11 items-center justify-center rounded-full transition-all duration-500"
        style={{
          right: "max(16px, calc(50vw - 240px + 16px))",
          ...glass,
          color: PLUM,
          opacity: scrolled ? 1 : 0,
          pointerEvents: scrolled ? "auto" : "none",
          transform: `scale(${scrolled ? 1 : 0.6})`,
        }}
      >
        <span className="text-[15px]">☰</span>
      </button>
      {menu && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-8" style={{ background: "rgba(244,239,250,0.96)", backdropFilter: "blur(8px)" }} onClick={() => setMenu(false)}>
          <nav aria-label={t.menu} className="w-full max-w-[340px] text-center hero-in" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-center">
              <Butterfly size={56} speed={2.4} />
            </div>
            <div className="mt-5 space-y-1">
              {inv.sections.map((s) => (
                <button key={s.id} type="button" onClick={() => jump(s.id)} className="block w-full py-2" style={{ fontFamily: DISPLAY, fontStyle: "italic", fontWeight: 700, fontSize: 25, color: PLUM }}>
                  {s.label}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setMenu(false)} className="mt-7" style={{ ...caps, color: VIOLET }}>✕ {t.close}</button>
          </nav>
        </div>
      )}

      {/* ─── HERO: big photo, butterflies drifting over it ─── */}
      <header id={S.hero} className="relative overflow-hidden pb-14 text-center" style={{ background: `linear-gradient(180deg, ${LILAC_DEEP} 0%, ${LILAC} 100%)` }}>
        <HeroPhoto src={inv.mainPhoto} fallback={LAVENDER} fade fadeHeight={36} />
        <CanvasFx kind="butterflies" colors={flyFx} density={1} className="z-[1]" />
        <div className="relative z-[2] -mt-10 px-6">
          <div className="flex justify-center hero-in" style={{ ["--d" as string]: "150ms" }}>
            <Butterfly size={60} speed={2.8} delay={1} />
          </div>
          <h1 className="mt-3 hero-in" style={{ fontFamily: DISPLAY, fontStyle: "italic", fontWeight: 700, fontSize: fitFont(heroName, "clamp(52px, 15vw, 74px)", EM.loraItalicBold), lineHeight: 1.04, color: PLUM, ["--d" as string]: "300ms" }}>
            {heroName}
          </h1>
          <div className="mt-2 hero-in" style={{ ["--d" as string]: "500ms" }}>
            <Trail delay={700} />
          </div>
          {inv.date && (
            <p className="mx-auto mt-5 w-fit rounded-full px-5 py-2.5 hero-in" style={{ ...glass, ...caps, ...nums, fontSize: 12, letterSpacing: "0.16em", color: PLUM, ["--d" as string]: "750ms" }}>
              {inv.dots}
              {inv.date.time ? <span style={{ color: VIOLET }}> · {inv.date.time}</span> : null}
            </p>
          )}
        </div>
      </header>

      {/* ─── INVITATION ─── */}
      <section id={S.invite} className={`relative pt-12 scroll-mt-4 ${inv.extraPhoto ? "pb-4" : "pb-14"}`}>
        <Head title="Құрметті қонақтар!" />
        <div {...rv("blur")} className="mx-auto max-w-[400px] px-7 text-center">
          {inv.invitation.split("\n").map((line, i) => (
            <p key={i} className={i ? "mt-3" : ""} style={{ fontSize: 16.5, lineHeight: 1.8, fontWeight: i ? 400 : 500, color: i ? MUTED : INK }}>
              {line}
            </p>
          ))}
          {inv.organizer && (
            <div className="mt-9">
              <p style={{ ...caps, fontSize: 10.5, color: VIOLET }}>{t.hosts}</p>
              <p className="mt-2" style={{ fontFamily: DISPLAY, fontStyle: "italic", fontWeight: 700, fontSize: fitFont(inv.organizer, "28px", EM.loraItalicBold, 56), lineHeight: 1.2, color: PLUM }}>{inv.organizer}</p>
            </div>
          )}
        </div>
        {inv.extraPhoto && (
          <div {...rv("zoom")} className="relative mt-14 px-5">
            <img src={inv.extraPhoto} alt="" loading="lazy" className="block aspect-[4/5] w-full rounded-[28px] object-cover" style={{ boxShadow: "0 28px 56px -32px rgba(74,44,99,0.6)" }} />
            <Butterfly size={58} speed={3} delay={0.6} className="absolute -top-7 left-8" style={{ rotate: "-18deg" }} />
          </div>
        )}
      </section>

      {/* ─── DATE: a calendar, the day marked by a butterfly ─── */}
      {inv.date && (
        <section id={S.date} className="relative overflow-hidden py-16 scroll-mt-4" style={{ background: band }}>
          <CanvasFx kind="butterflies" colors={flyFx} density={0.6} />
          <div className="relative">
            <Head kicker={t.date} title={t.save} />
            <div {...rv("zoom")} className="px-5">
              <div className="mx-auto max-w-[380px] rounded-[28px] px-5 pt-6 pb-5" style={glass}>
                <div className="flex items-baseline justify-between px-1">
                  <span className="capitalize" style={{ fontFamily: DISPLAY, fontStyle: "italic", fontWeight: 700, fontSize: 28, color: PLUM }}>{inv.month}</span>
                  <span style={{ ...caps, ...nums, fontSize: 12, color: VIOLET }}>{inv.date.year}</span>
                </div>
                <div className="mt-4 grid grid-cols-7 gap-y-1 text-center">
                  {WEEK_SHORT.kk.map((d) => (
                    <span key={d} className="pb-2 text-[11px] font-semibold uppercase" style={{ color: VIOLET }}>{d}</span>
                  ))}
                  {monthMatrix(inv.date.year, inv.date.month).map((d, i) => {
                    const on = d === inv.date!.day;
                    return (
                      <span key={i} className="relative flex h-10 items-center justify-center text-[14.5px]" style={{ ...nums, color: on ? WHITE : d ? INK : "transparent", fontWeight: on ? 700 : 500 }}>
                        {on && <span className="absolute left-1/2 top-1/2 h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-[12px]" style={{ background: `linear-gradient(135deg, ${VIOLET} 0%, ${PLUM} 100%)`, boxShadow: "0 8px 16px -8px rgba(74,44,99,0.9)" }} />}
                        <span className="relative">{d ?? "·"}</span>
                        {on && <Butterfly size={36} speed={2.6} delay={0.8} className="absolute -right-2.5 -top-4" style={{ rotate: "22deg" }} />}
                      </span>
                    );
                  })}
                </div>
                <p className="mt-4 flex items-center justify-center gap-3 border-t pt-4" style={{ ...caps, ...nums, fontSize: 11.5, color: MUTED, borderColor: LINE }}>
                  <span>{inv.weekday}</span>
                  {inv.date.time && (
                    <>
                      <span style={{ color: LAVENDER }}>✦</span>
                      <span style={{ color: PLUM }}>{inv.date.time}</span>
                    </>
                  )}
                </p>
              </div>
            </div>
            <LiveCountdown date={inv.date?.date}>
              {(cd) => cd && cd.state !== "past" && (
                <div {...rv("rise", 100)} className="mt-10 px-5 text-center">
                  <p style={{ ...caps, fontSize: 10.5, color: VIOLET }}>{cd.state === "today" ? t.today : t.countdown}</p>
                  {cd.state === "before" && (
                    <div className="mx-auto mt-5 grid max-w-[380px] grid-cols-4 gap-2.5">
                      {cd.parts.map((v, i) => (
                        <div key={i} className="flex flex-col items-center gap-1 rounded-[20px] py-4" style={glass}>
                          <span style={{ ...nums, fontFamily: DISPLAY, fontStyle: "italic", fontWeight: 700, fontSize: 32, lineHeight: 1, color: PLUM }}>{i ? pad2(v) : v}</span>
                          <span style={{ ...caps, fontSize: 9, letterSpacing: "0.12em", color: MUTED }}>{t.unitsShort[i]}</span>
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

      {/* ─── PROGRAM: cards along a dotted flight line ─── */}
      {inv.has.program && (
        <section id={S.program} className="relative py-14 scroll-mt-4">
          <Head kicker={t.program} title={t.programFull} />
          <div className="relative mx-auto max-w-[400px] px-5">
            <span aria-hidden className="absolute top-8 bottom-8 left-[50px] border-l-2 border-dotted" style={{ borderColor: LAVENDER }} />
            <div className="space-y-3">
              {inv.program.map((p, i) => (
                <div key={i} {...rv(i % 2 ? "right" : "left", i * 70)} className="relative flex items-center gap-4 rounded-[22px] py-3.5 pl-3 pr-5" style={{ background: WHITE, boxShadow: "0 16px 32px -26px rgba(74,44,99,0.6)" }}>
                  <span className="shrink-0 rounded-[14px] px-2.5 py-2 text-center" style={{ ...nums, minWidth: 62, background: i % 2 ? BLUSH : LAVENDER, color: PLUM, fontFamily: DISPLAY, fontStyle: "italic", fontWeight: 700, fontSize: 17 }}>{p.time || "—"}</span>
                  <span className="text-[16px] font-medium leading-snug" style={{ color: INK }}>{p.title}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── VENUE: a butterfly resting on the photo ─── */}
      {inv.has.venue && (
        <section id={S.venue} className="relative py-14 scroll-mt-4" style={{ background: band }}>
          <Head kicker={t.venue} title={inv.venueName ?? t.venueFull} />
          {inv.venuePhoto && (
            <div {...rv("fade")} className="relative px-5">
              <img src={inv.venuePhoto} alt="" loading="lazy" className="block aspect-[4/3] w-full rounded-[28px] object-cover" style={{ boxShadow: "0 28px 56px -32px rgba(74,44,99,0.6)" }} />
              <Butterfly size={54} speed={3.6} delay={1.2} className="absolute -bottom-6 right-9" style={{ rotate: "16deg" }} />
            </div>
          )}
          {inv.venueAddress && <p {...rv("fade")} className="mt-8 px-8 text-center text-[16px] leading-relaxed" style={{ color: MUTED }}>{inv.venueAddress}</p>}
          {inv.location.mapsUrl && (
            <div className="mt-8 text-center">
              <Button href={inv.location.mapsUrl} external>{t.route} →</Button>
            </div>
          )}
        </section>
      )}

      {/* ─── GALLERY: two staggered columns ─── */}
      {inv.has.gallery && (
        <section id={S.gallery} className="relative py-14 scroll-mt-4">
          <Head kicker={t.gallery} title={t.galleryTitle} />
          <div className={`grid gap-3 px-4 ${inv.gallery.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
            {cols.map((col, c) =>
              col.length ? (
                <div key={c} className={`space-y-3 ${c ? "pt-10" : ""}`}>
                  {col.map(({ src, i }, k) => (
                    <button key={i} type="button" onClick={() => setView(i)} {...rv("zoom", (k % 2) * 90)} className="block w-full overflow-hidden rounded-[22px]" style={{ boxShadow: "0 18px 36px -26px rgba(74,44,99,0.6)" }}>
                      <img src={src} alt="" loading="lazy" className={`block w-full object-cover transition-transform duration-700 active:scale-[1.03] ${(k + c) % 2 ? "aspect-[4/5]" : "aspect-[3/4]"}`} />
                    </button>
                  ))}
                </div>
              ) : null,
            )}
          </div>
        </section>
      )}

      {/* ─── INFO ─── */}
      {inv.has.info && (
        <section id={S.info} className="relative py-14 scroll-mt-4">
          <Head kicker={t.info} title={t.infoTitle} />
          <div className="mx-auto max-w-[400px] space-y-3 px-5">
            {inv.info.map((it, i) => (
              <div key={i} {...rv("rise", i * 80)} className="rounded-[22px] px-5 py-5" style={{ background: WHITE, boxShadow: "0 16px 32px -26px rgba(74,44,99,0.55)" }}>
                <p style={{ ...caps, fontSize: 10.5, color: VIOLET }}>{it.title}</p>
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

      {/* ─── RSVP: glass card, answers as rows ─── */}
      <section id={S.rsvp} className="relative py-16 scroll-mt-4" style={{ background: band }}>
        <Head kicker={t.rsvp} title={t.rsvpTitle} />
        <div ref={rsvpBox} {...rv("rise")} className="px-5">
          <div className="mx-auto max-w-[400px] rounded-[28px] px-5 py-7" style={glass}>
            {rsvp.done ? (
              <div className="py-4 text-center">
                <div className="flex justify-center">
                  <Butterfly size={64} speed={2.2} />
                </div>
                <p className="mt-4" style={{ fontFamily: DISPLAY, fontStyle: "italic", fontWeight: 700, fontSize: 38, lineHeight: 1.1, color: PLUM }}>{rsvp.t.thanks}</p>
                <p className="mt-2" style={{ color: MUTED }}>{rsvp.t.received}</p>
                <button type="button" onClick={rsvp.again} className="mt-5" style={{ ...caps, fontSize: 10.5, color: VIOLET }}>{rsvp.t.another}</button>
              </div>
            ) : (
              <>
                <p className="text-center text-[15px] leading-relaxed" style={{ color: MUTED }}>{t.rsvpHint}</p>
                <label className="mt-6 block" style={{ ...caps, fontSize: 10.5, color: VIOLET }}>
                  {rsvp.t.name}
                  <input
                    value={rsvp.name}
                    onChange={(e) => rsvp.setName(e.target.value)}
                    placeholder={rsvp.t.namePlaceholder}
                    className="mt-2 block w-full rounded-2xl px-4 py-3.5 outline-none placeholder:text-[rgba(102,88,122,0.55)]"
                    style={{ ...field, fontWeight: 500, letterSpacing: 0, textTransform: "none" }}
                  />
                </label>
                <p className="mt-7" style={{ ...caps, fontSize: 10.5, color: VIOLET }}>{rsvp.t.question}</p>
                <div role="radiogroup" className="mt-3 space-y-2">
                  {rsvp.t.options.map((o) => {
                    const on = rsvp.status === o.value;
                    return (
                      <button
                        key={o.value}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => rsvp.setStatus(o.value)}
                        className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition-all duration-300"
                        style={{ background: on ? `linear-gradient(135deg, ${VIOLET} 0%, ${PLUM} 100%)` : "rgba(255,255,255,0.85)", border: `1px solid ${on ? "transparent" : LINE}`, color: on ? WHITE : INK, boxShadow: on ? "0 12px 24px -14px rgba(74,44,99,0.9)" : undefined }}
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px]" style={{ border: `1.5px solid ${on ? WHITE : LAVENDER}`, background: on ? WHITE : "transparent", color: PLUM }}>{on ? "✓" : ""}</span>
                        <span className="min-w-0">
                          <span className="block text-[15px] font-semibold leading-tight">{o.label}</span>
                          <span className="mt-0.5 block text-[12.5px] leading-snug" style={{ color: on ? "rgba(255,255,255,0.82)" : MUTED }}>{o.desc}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
                {rsvp.error && <p className="mt-3 text-center text-[13px] text-red-700">{rsvp.error}</p>}
                <button
                  type="button"
                  onClick={rsvp.submit}
                  disabled={!rsvp.canSubmit}
                  className="mt-7 w-full rounded-full py-4 transition-colors duration-300"
                  style={{ ...caps, fontSize: 12, color: WHITE, background: rsvp.canSubmit || rsvp.loading ? PLUM : OFF }}
                >
                  {rsvp.loading ? rsvp.t.sending : rsvp.t.send}
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ─── WISHES ─── */}
      <section id={S.wishes} className="relative py-14 scroll-mt-4">
        <Head kicker="Бата-тілек" title={t.wishesTitle} />
        <div className="mx-auto max-w-[400px] space-y-3 px-5">
          {wishes.list.length === 0 && (
            <p {...rv("fade")} className="rounded-[22px] px-6 py-7 text-center" style={{ fontSize: 16, color: MUTED, background: LILAC_DEEP }}>
              {wishes.t.empty}
            </p>
          )}
          {(showAll ? wishes.list : wishes.list.slice(0, 4)).map((m, i) => (
            <figure key={m.id} {...rv(i % 2 ? "right" : "left", Math.min(i, 3) * 70)} className={`relative rounded-[22px] px-5 pt-5 pb-4 ${i % 2 ? "ml-6" : "mr-6"}`} style={{ background: i % 2 ? "#FCEFF4" : WHITE, boxShadow: "0 16px 32px -26px rgba(74,44,99,0.55)" }}>
              <p className="relative whitespace-pre-line break-words text-[15.5px] leading-relaxed" style={{ color: INK }}>{m.message}</p>
              <figcaption className="mt-3 flex items-center justify-between gap-3 text-[12.5px]">
                <span style={{ fontFamily: DISPLAY, fontStyle: "italic", fontWeight: 700, fontSize: 16, color: PLUM }}>{m.sender_name}</span>
                <span className="shrink-0" style={{ color: MUTED }}>{wishes.date(m.created_at)}</span>
              </figcaption>
            </figure>
          ))}
          {wishes.list.length > 4 && (
            <button type="button" onClick={() => setShowAll((v) => !v)} className="block w-full pt-2 text-center text-[13.5px] font-semibold underline underline-offset-4" style={{ color: PLUM }}>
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
            className="w-full rounded-2xl px-4 py-3.5 outline-none placeholder:text-[rgba(102,88,122,0.6)]"
            style={field}
          />
          <textarea
            value={wishes.text}
            onChange={(e) => wishes.setText(e.target.value)}
            placeholder={wishes.t.messagePlaceholder}
            aria-label={wishes.t.message}
            rows={3}
            maxLength={WISH_MAX}
            className="mt-2.5 w-full resize-none rounded-2xl px-4 py-3.5 outline-none placeholder:text-[rgba(102,88,122,0.6)]"
            style={field}
          />
          <div className="mt-4 flex items-center justify-between gap-3">
            <span className="text-[12.5px]" style={{ color: wishes.error ? "#B4232F" : VIOLET }}>
              {wishes.error || (wishes.sent ? wishes.t.sent : `${wishes.text.length}/${WISH_MAX}`)}
            </span>
            <button type="button" onClick={wishes.submit} disabled={!wishes.canSubmit} className="rounded-full px-7 py-3 transition-colors duration-300" style={{ ...caps, fontSize: 11.5, color: WHITE, background: wishes.canSubmit || wishes.loading ? PLUM : OFF }}>
              {wishes.loading ? wishes.t.sending : wishes.t.send}
            </button>
          </div>
        </div>
      </section>

      {/* ─── FOOTER: plum dusk, butterflies still flying ─── */}
      <footer className="relative overflow-hidden px-6 pt-14 pb-28 text-center" style={{ background: `linear-gradient(180deg, ${PLUM} 0%, ${NIGHT} 100%)`, color: NIGHT_TEXT }}>
        <CanvasFx kind="butterflies" colors={["#D9C8F2", "#F6CADB", "#B79BE0", "#FFFFFF"]} density={0.8} />
        <div className="relative">
          <div {...rv("zoom")} className="flex justify-center">
            <Butterfly size={64} speed={2.8} body="#F6F0FC" />
          </div>
          <p className="mt-5" style={{ ...caps, color: LAVENDER }}>{t.withLove}</p>
          <p className="mt-3" style={{ fontFamily: DISPLAY, fontStyle: "italic", fontWeight: 700, fontSize: fitFont(inv.organizer ?? heroName, "34px", EM.loraItalicBold), lineHeight: 1.15, color: NIGHT_TEXT }}>{inv.organizer ?? heroName}</p>
          <p className="mt-2 text-[16px]" style={{ color: "rgba(246,240,252,0.75)" }}>{t.footer}</p>
          <FooterNote
            t={t}
            className="mx-auto mt-10 max-w-[340px]"
            theme={{
              color: NIGHT_TEXT,
              muted: "rgba(246,240,252,0.66)",
              accent: BLUSH,
              line: "rgba(201,181,232,0.32)",
              font: SANS,
              display: DISPLAY,
              displayStyle: { fontStyle: "italic", fontWeight: 700, fontSize: 26, color: BLUSH },
              button: { background: BLUSH, color: NIGHT, borderRadius: 999 },
            }}
          />
        </div>
      </footer>

      {view !== null && <Lightbox urls={inv.gallery} index={view} onClose={() => setView(null)} onIndex={setView} closeLabel={t.close} />}
    </div>
  );
}
