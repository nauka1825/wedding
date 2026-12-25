"use client";

/**
 * Lettre — a classic wedding letter. Ivory paper and navy ink with
 * champagne gold: a wax seal with the couple's initials pressed onto the
 * hero, the invitation rising out of an open envelope, the date as a
 * postage stamp with a postmark, the programme as a dotted menu card, an
 * airmail-striped reply card with tick boxes, and wishes on lined paper.
 * Old Standard TT with Commissioner.
 */
import { Fragment, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Wedding } from "@/lib/supabase";
import FloatingMusic from "../FloatingMusic";
import Lightbox from "../Lightbox";
import { rv, RevealWords } from "../motion";
import { buildInvite, pad2, SECTION_IDS as S, type Lang } from "../kit/data";
import { useRsvp, useWishes, WISH_MAX } from "../kit/guests";
import { LiveCountdown, StaticCss } from "../kit/static";
import { HeroPhoto } from "../kit/hero";
import { FooterNote } from "../kit/footer";
import { EM, fitFont } from "../kit/fit";
import { burstConfetti } from "../kit/canvas";
import { PaymentLock, TopDock } from "../kit/nav";

const IVORY = "#F7F4EE";
const PAPER = "#FDFBF7";
const MIST = "#E3E9F1";
const NAVY = "#1F2D4D";
const NAVY_SIDE = "#273863";
const NAVY_BACK = "#16213B";
const BLUE = "#5E7699";
const GOLD = "#B39463";
const GOLD_SOFT = "#E2CB9B";
const MUTED = "#6B7383";
const LINE = "rgba(31,45,77,0.14)";
const OFF = "#C5CCD6"; // a button that cannot be pressed yet

const DISPLAY = "'Old Standard TT', 'PT Serif', Georgia, serif";
const SANS = "'Commissioner', system-ui, sans-serif";
const FONTS =
  "@import url('https://fonts.googleapis.com/css2?family=Old+Standard+TT:ital,wght@0,400;0,700;1,400&family=Commissioner:wght@300;400;500;600&display=swap');" +
  // the wax seal is pressed on: on load (.lettre-press) or when its block scrolls in (.lettre-press-rv)
  "@keyframes lettre-press { 0% { opacity: 0; scale: 1.7; rotate: -16deg; } 55% { opacity: 1; scale: 0.92; rotate: 3deg; } 100% { opacity: 1; scale: 1; rotate: 0deg; } }" +
  ".lettre-press { animation: lettre-press 1.1s cubic-bezier(0.3, 0.7, 0.3, 1) var(--d, 0ms) both; }" +
  ".lettre-press-rv { transition: opacity 0.4s ease 0.25s, scale 0.8s cubic-bezier(0.3, 1.5, 0.5, 1) 0.25s, rotate 0.8s ease 0.25s; }" +
  "[data-reveal]:not([data-shown]) .lettre-press-rv { opacity: 0; scale: 1.6; rotate: -14deg; }" +
  // the letter slides up out of its envelope
  ".lettre-card { transition: translate 1.5s cubic-bezier(0.2, 0.7, 0.2, 1) 0.15s; }" +
  "[data-reveal]:not([data-shown]) .lettre-card { translate: 0 120px; }" +
  // the postmark is stamped after the stamp appears
  ".lettre-mark { transition: opacity 0.35s ease 0.8s, scale 0.55s cubic-bezier(0.3, 1.6, 0.5, 1) 0.8s; }" +
  "[data-reveal]:not([data-shown]) .lettre-mark { opacity: 0; scale: 1.4; }" +
  "@media (prefers-reduced-motion: reduce) { .lettre-press, .lettre-press-rv, .lettre-card, .lettre-mark { animation: none !important; transition: none !important; opacity: 1 !important; scale: 1 !important; rotate: 0deg !important; translate: none !important; } }";

const caps: CSSProperties = { fontFamily: SANS, fontSize: 10.5, fontWeight: 500, letterSpacing: "0.28em", textTransform: "uppercase" };
const nums: CSSProperties = { fontVariantNumeric: "lining-nums tabular-nums" };
/** Airmail stripes, in navy and gold. */
const AIRMAIL = `repeating-linear-gradient(135deg, ${NAVY} 0 12px, transparent 12px 18px, ${GOLD} 18px 30px, transparent 30px 36px)`;
const band = `linear-gradient(180deg, ${IVORY} 0%, ${MIST} 16%, ${MIST} 84%, ${IVORY} 100%)`;

/** A wax blob: a circle with a slightly uneven rim. */
const SEAL_PATH = (() => {
  const pts: string[] = [];
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    const r = 47 + 2.2 * Math.sin(a * 7 + 0.6) + 1.4 * Math.sin(a * 13 + 2.1) + 0.8 * Math.sin(a * 23);
    pts.push(`${(50 + r * Math.cos(a)).toFixed(2)} ${(50 + r * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join(" L")} Z`;
})();

/** Wax gradient (light → dark), the initials' ink and their emboss shadow. */
const WAX = {
  navy: { fill: ["#6177A6", "#2E4272", "#141F40"], ink: "#E1E7F4", shade: "#0B1330" },
  gold: { fill: ["#F6E6BE", "#CDAE70", "#86662F"], ink: "#5E4419", shade: "#FFF4D6" },
} as const;

function Seal({ initials, size = 104, wax = "navy" }: { initials: string[]; size?: number; wax?: keyof typeof WAX }) {
  const gid = `seal${useId().replace(/:/g, "")}`;
  const { fill, ink, shade } = WAX[wax];
  const [light, mid, dark] = fill;
  const [a, b] = initials;
  return (
    <svg aria-hidden viewBox="-3 -3 106 106" width={size} height={size} className="block overflow-visible" style={{ filter: "drop-shadow(0 8px 14px rgba(20,25,45,0.3))" }}>
      <defs>
        <radialGradient id={gid} cx="36%" cy="30%" r="78%">
          <stop offset="0" stopColor={light} />
          <stop offset="0.55" stopColor={mid} />
          <stop offset="1" stopColor={dark} />
        </radialGradient>
      </defs>
      <path d={SEAL_PATH} fill={`url(#${gid})`} />
      <circle cx={50} cy={50} r={35} fill="none" stroke={dark} strokeOpacity={0.55} strokeWidth={2.6} />
      <circle cx={50} cy={51} r={35} fill="none" stroke={light} strokeOpacity={0.4} strokeWidth={0.9} />
      {[0, 1].map((k) => (
        <text
          key={k}
          x={50}
          y={k ? 58 : 59}
          textAnchor="middle"
          fontFamily={DISPLAY}
          fontStyle="italic"
          fontSize={b ? 29 : 36}
          fill={k ? ink : shade}
          fillOpacity={k ? 0.95 : 0.55}
        >
          {a ?? "♡"}
          {b && (
            <>
              <tspan fontSize={18} dx={1} dy={-3}>&amp;</tspan>
              <tspan dx={1} dy={3}>{b}</tspan>
            </>
          )}
        </text>
      ))}
    </svg>
  );
}

function HeartRule({ color = GOLD, className = "" }: { color?: string; className?: string }) {
  return (
    <span aria-hidden className={`flex items-center justify-center gap-3 ${className}`}>
      <span className="h-px w-10" style={{ background: color }} />
      <svg viewBox="0 0 24 24" width={11} height={11} fill={color}>
        <path d="M12 21.2l-1.45-1.32C5.4 15.2 2 12.12 2 8.35 2 5.27 4.42 2.85 7.5 2.85c1.74 0 3.41.81 4.5 2.09 1.09-1.28 2.76-2.09 4.5-2.09 3.08 0 5.5 2.42 5.5 5.5 0 3.77-3.4 6.85-8.55 11.54L12 21.2z" />
      </svg>
      <span className="h-px w-10" style={{ background: color }} />
    </span>
  );
}

function Head({ label, title }: { label?: string; title: string }) {
  return (
    <div className="mb-10 text-center">
      {label && <p {...rv("fade")} style={{ ...caps, color: BLUE }}>{label}</p>}
      <RevealWords as="h2" text={title} style={{ fontFamily: DISPLAY, fontStyle: "italic", fontWeight: 400, fontSize: fitFont(title, "38px", EM.oldStandardItalic), lineHeight: 1.12, color: NAVY, marginTop: label ? 12 : 0 }} />
      <div {...rv("fade", 150)}>
        <HeartRule className="mt-5" />
      </div>
    </div>
  );
}

function Sec({ id, children, style }: { id: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <section id={id} className="relative px-6 py-14 scroll-mt-16" style={style}>
      {children}
    </section>
  );
}

function InkButton({ href, children, external }: { href: string; children: ReactNode; external?: boolean }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 transition-opacity active:opacity-80"
      style={{ ...caps, fontSize: 11, color: IVORY, background: NAVY, boxShadow: "0 12px 24px -14px rgba(31,45,77,0.8)" }}
    >
      {children}
    </a>
  );
}

const field: CSSProperties = { fontFamily: SANS, fontSize: 16, color: NAVY, borderBottom: `1px solid ${LINE}` };

export default function Lettre({ wedding, defaultLang = "kk" }: { wedding: Wedding; defaultLang?: Lang }) {
  // The language is chosen on the opening screen (WeddingLanguageGate).
  const lang = defaultLang;
  const inv = buildInvite(wedding, lang, "toijiri");
  const t = inv.t;
  const [view, setView] = useState<number | null>(null);
  const rsvpBox = useRef<HTMLDivElement>(null);
  const rsvp = useRsvp(inv.id, inv.lang, inv.kind, () => burstConfetti([NAVY, GOLD, GOLD_SOFT, BLUE, MIST], rsvpBox.current));
  const wishes = useWishes(inv.id, inv.lang, inv.kind);
  const [showAll, setShowAll] = useState(false);
  const initials = inv.names.map((n) => n.charAt(0).toUpperCase()).filter(Boolean);
  const postmark = [inv.weekday, inv.date?.time, inv.dots].filter(Boolean).join(" · ").toUpperCase();

  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ background: IVORY, color: NAVY, fontFamily: SANS }}>
      <StaticCss css={FONTS} />
      {inv.locked && <PaymentLock text={t.locked} font={DISPLAY} />}
      <FloatingMusic src={inv.song} color={IVORY} background={NAVY} />
      <TopDock
        items={inv.sections}
        theme={{ background: "rgba(253,251,247,0.85)", color: MUTED, activeBackground: NAVY, activeColor: IVORY, border: LINE, font: SANS, shadow: "0 10px 26px -16px rgba(31,45,77,0.45)" }}
      />

      <div className="relative z-[1]">
        {/* ─── HERO: photo, then a wax seal pressed on ─── */}
        <header id={S.hero} className="relative pb-12 text-center">
          <HeroPhoto src={inv.mainPhoto} fallback={MIST} fade fadeHeight={30} />
          <div className="relative -mt-16 px-6">
            <div className="mx-auto w-fit lettre-press" style={{ ["--d" as string]: "700ms" } as CSSProperties}>
              <Seal initials={initials} />
            </div>
            <h1 className="mt-5 hero-in" style={{ fontFamily: DISPLAY, fontStyle: "italic", fontWeight: 400, fontSize: fitFont(inv.names, "clamp(40px, 12vw, 56px)", EM.oldStandardItalic), lineHeight: 1.05, color: NAVY, ["--d" as string]: "300ms" }}>
              {inv.names[0]}
              {inv.names[1] && (
                <>
                  <span className="my-1 block" style={{ fontSize: 30, color: GOLD }}>&amp;</span>
                  {inv.names[1]}
                </>
              )}
            </h1>
            {inv.date && (
              <div className="mt-6 flex items-center justify-center gap-4 hero-in" style={{ ["--d" as string]: "500ms" }}>
                <span className="h-px w-8" style={{ background: GOLD }} />
                <span style={{ ...caps, fontSize: 11.5, color: NAVY }}>{inv.dateLong}</span>
                <span className="h-px w-8" style={{ background: GOLD }} />
              </div>
            )}
          </div>
        </header>

        {/* ─── INVITATION: a letter rising out of its envelope ─── */}
        <section id={S.invite} className={`relative px-5 pt-8 scroll-mt-16 ${inv.extraPhoto ? "pb-14" : "pb-4"}`}>
          <div {...rv("fade")} data-rv-side="none" className="relative mx-auto max-w-[370px] overflow-hidden pt-4">
            {/* back of the envelope and its open flap */}
            <svg aria-hidden viewBox="0 0 370 100" preserveAspectRatio="none" className="absolute inset-x-0 h-[100px] w-full" style={{ bottom: 168 }}>
              <path d="M0 100 L178 6 Q185 1 192 6 L370 100 Z" fill={NAVY_BACK} />
            </svg>
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-[170px] rounded-b-[6px]" style={{ background: NAVY_BACK }} />
            {/* the letter */}
            <div className="lettre-card relative mx-5 rounded-[3px] px-7 pt-10 pb-[164px] text-center" style={{ background: PAPER, boxShadow: "0 -6px 24px -10px rgba(20,25,45,0.35)" }}>
              <HeartRule />
              {inv.invitation.split("\n").map((line, i) => (
                <p key={i} className={i ? "mt-3" : "mt-6"} style={{ fontSize: i ? 15 : 16.5, lineHeight: 1.8, fontWeight: i ? 300 : 400, color: i ? MUTED : NAVY }}>
                  {line}
                </p>
              ))}
              {inv.organizer && (
                <div className="mt-8">
                  <p style={{ ...caps, fontSize: 9.5, color: BLUE }}>{t.hosts}</p>
                  <p className="mt-2" style={{ fontFamily: DISPLAY, fontStyle: "italic", fontSize: fitFont(inv.organizer, "26px", EM.oldStandardItalic, 136), color: NAVY }}>{inv.organizer}</p>
                </div>
              )}
            </div>
            {/* front pocket */}
            <svg aria-hidden viewBox="0 0 370 150" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[150px] w-full">
              <path d="M0 0 L200 98 L0 150 Z" fill={NAVY_SIDE} />
              <path d="M370 0 L170 98 L370 150 Z" fill={NAVY_SIDE} />
              <path d="M0 150 L178 66 Q185 62 192 66 L370 150 Z" fill={NAVY} />
              <path d="M0 150 L178 66 Q185 62 192 66 L370 150" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth={1} />
            </svg>
          </div>
          {inv.extraPhoto && (
            <img {...rv("zoom")} src={inv.extraPhoto} alt="" loading="lazy" className="mx-auto mt-12 block aspect-[4/5] w-full max-w-[380px] rounded-[22px] object-cover" style={{ boxShadow: "0 24px 44px -28px rgba(31,45,77,0.55)" }} />
          )}
        </section>

        {/* ─── DATE: a postage stamp with a postmark ─── */}
        {inv.date && (
          <Sec id={S.date} style={{ background: band }}>
            <Head label={t.date} title={t.save} />
            <div {...rv("zoom")} className="relative mx-auto w-fit">
              <div
                className="relative"
                style={{
                  width: 208,
                  height: 256,
                  padding: 12,
                  background: `radial-gradient(circle, transparent 5px, ${PAPER} 5.5px) -8px -8px / 16px 16px`,
                  filter: "drop-shadow(0 12px 20px rgba(31,45,77,0.2))",
                  rotate: "-3deg",
                }}
              >
                <div className="flex h-full flex-col items-center justify-center" style={{ background: MIST, boxShadow: `inset 0 0 0 6px ${MIST}, inset 0 0 0 7px rgba(31,45,77,0.35)` }}>
                  <span style={{ ...caps, fontSize: 10, color: BLUE }}>{inv.month}</span>
                  <span className="my-1" style={{ ...nums, fontFamily: DISPLAY, fontSize: 96, lineHeight: 1, color: NAVY }}>{inv.date.day}</span>
                  <span style={{ ...caps, fontSize: 10, color: BLUE }}>{inv.date.year}</span>
                  <HeartRule className="mt-4" color={GOLD} />
                </div>
              </div>
              {/* postmark */}
              <svg aria-hidden viewBox="0 0 160 120" className="lettre-mark pointer-events-none absolute -right-[56px] -top-6 w-[160px]" style={{ rotate: "-12deg" }}>
                <defs>
                  <path id="lettre-pm" d="M110 60 m-35.5 0 a35.5 35.5 0 1 1 71 0 a35.5 35.5 0 1 1 -71 0" />
                </defs>
                <g fill="none" stroke={NAVY} strokeOpacity={0.55} strokeWidth={1.6}>
                  <circle cx={110} cy={60} r={42} />
                  <circle cx={110} cy={60} r={29} />
                  {[44, 56, 68, 80].map((y) => (
                    <path key={y} d={`M2 ${y} q8 -7 16 0 t16 0 t16 0 t16 0`} />
                  ))}
                </g>
                <text fill={NAVY} fillOpacity={0.6} fontFamily={SANS} fontSize={8} fontWeight={600} letterSpacing={1}>
                  <textPath href="#lettre-pm" textLength={216} lengthAdjust="spacing">{postmark}</textPath>
                </text>
                <path transform="translate(100 50) scale(0.85)" d="M12 21.2l-1.45-1.32C5.4 15.2 2 12.12 2 8.35 2 5.27 4.42 2.85 7.5 2.85c1.74 0 3.41.81 4.5 2.09 1.09-1.28 2.76-2.09 4.5-2.09 3.08 0 5.5 2.42 5.5 5.5 0 3.77-3.4 6.85-8.55 11.54L12 21.2z" fill={NAVY} fillOpacity={0.55} />
              </svg>
            </div>
            <p {...rv("fade")} className="mt-8 text-center capitalize" style={{ fontFamily: DISPLAY, fontStyle: "italic", fontSize: 23, color: NAVY }}>
              {inv.weekday}
              {inv.date.time ? ` · ${inv.date.time}` : ""}
            </p>
            <LiveCountdown date={inv.date?.date}>
              {(cd) => cd && cd.state !== "past" && (
                <div {...rv("rise", 100)} className="mt-9 text-center">
                  <p style={{ ...caps, fontSize: 10, color: MUTED }}>{cd.state === "today" ? t.today : t.countdown}</p>
                  {cd.state === "before" && (
                    <div className="mx-auto mt-4 flex max-w-[330px] items-start justify-between">
                      {cd.parts.map((v, i) => (
                        <Fragment key={i}>
                          {i > 0 && <span className="mt-3 h-1.5 w-1.5 rotate-45" style={{ background: GOLD }} />}
                          <div className="flex min-w-[56px] flex-col items-center gap-1">
                            <span style={{ ...nums, fontFamily: DISPLAY, fontSize: 36, lineHeight: 1, color: NAVY }}>{i ? pad2(v) : v}</span>
                            <span style={{ ...caps, fontSize: 9, letterSpacing: "0.16em", color: MUTED }}>{t.unitsShort[i]}</span>
                          </div>
                        </Fragment>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </LiveCountdown>
          </Sec>
        )}

        {/* ─── PROGRAM: a dotted menu card ─── */}
        {inv.has.program && (
          <Sec id={S.program}>
            <Head label={t.program} title={t.programFull} />
            <div className="mx-auto max-w-[380px]">
              {inv.program.map((p, i) => (
                <div key={i} {...rv("rise", i * 80)} className="flex items-baseline gap-3 py-3.5">
                  <span className="shrink-0" style={{ ...nums, fontFamily: DISPLAY, fontSize: 23, color: NAVY }}>{p.time || "♡"}</span>
                  <span aria-hidden className="mb-[5px] min-w-[24px] flex-1 border-b-2 border-dotted" style={{ borderColor: "rgba(179,148,99,0.6)" }} />
                  <span className="max-w-[62%] text-right text-[15.5px] leading-snug" style={{ color: NAVY }}>{p.title}</span>
                </div>
              ))}
            </div>
          </Sec>
        )}

        {/* ─── VENUE ─── */}
        {inv.has.venue && (
          <Sec id={S.venue}>
            <Head label={t.venue} title={inv.venueName ?? t.venueFull} />
            {inv.venuePhoto && (
              <img {...rv("zoom")} src={inv.venuePhoto} alt="" loading="lazy" className="mx-auto block aspect-[4/3] w-full max-w-[400px] rounded-[22px] object-cover" style={{ boxShadow: "0 24px 44px -28px rgba(31,45,77,0.55)" }} />
            )}
            {inv.venueAddress && <p {...rv("fade")} className="mt-6 text-center text-[15.5px] leading-relaxed" style={{ color: MUTED }}>{inv.venueAddress}</p>}
            {inv.location.mapsUrl && (
              <div className="mt-7 text-center">
                <InkButton href={inv.location.mapsUrl} external>{t.route} →</InkButton>
              </div>
            )}
          </Sec>
        )}

        {/* ─── COUPLE ─── */}
        {inv.has.couple && (
          <Sec id={S.couple} style={{ background: band }}>
            <Head label={t.couple} title={inv.coupleLine} />
            {inv.couple.length > 0 && (
              <div className={`mx-auto grid max-w-[400px] gap-4 ${inv.couple.length === 2 ? "grid-cols-2" : "max-w-[220px] grid-cols-1"}`}>
                {inv.couple.map((p, i) => (
                  <figure key={i} {...rv("rise", i * 120)} className={`text-center ${i ? "mt-8" : ""}`}>
                    {p.photo ? (
                      <img src={p.photo} alt={p.name} loading="lazy" className="block aspect-[3/4] w-full rounded-[20px] object-cover" style={{ boxShadow: "0 20px 36px -24px rgba(31,45,77,0.6)" }} />
                    ) : (
                      <div className="aspect-[3/4] w-full rounded-[20px]" style={{ background: MIST }} />
                    )}
                    <figcaption className="mt-4">
                      <p style={{ fontFamily: DISPLAY, fontStyle: "italic", fontSize: fitFont(p.name, "24px", EM.oldStandardItalic, 64, 2), color: NAVY }}>{p.name}</p>
                      {p.link && (
                        <a href={p.link} target="_blank" rel="noopener noreferrer" style={{ ...caps, fontSize: 9.5, letterSpacing: "0.12em", color: BLUE }}>
                          {p.handle}
                        </a>
                      )}
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}
            {inv.poem && (
              <blockquote {...rv("blur")} className="mx-auto mt-12 max-w-[340px] text-center" style={{ fontFamily: DISPLAY, fontStyle: "italic", fontSize: 21, lineHeight: 1.55, color: NAVY }}>
                {inv.poem.split("\n").map((l, i) => (
                  <span key={i} className="block">{l}</span>
                ))}
              </blockquote>
            )}
          </Sec>
        )}

        {/* ─── GALLERY: soft masonry ─── */}
        {inv.has.gallery && (
          <Sec id={S.gallery}>
            <Head label={t.gallery} title={t.galleryTitle} />
            <div className="columns-2 gap-3">
              {inv.gallery.map((src, i) => (
                <button key={i} type="button" onClick={() => setView(i)} {...rv("zoom", (i % 2) * 100)} className="mb-3 block w-full break-inside-avoid overflow-hidden rounded-[18px]">
                  <img src={src} alt="" loading="lazy" className={`block w-full object-cover ${["aspect-[3/4]", "aspect-square", "aspect-[4/5]"][i % 3]}`} />
                </button>
              ))}
            </div>
          </Sec>
        )}

        {/* ─── INFO ─── */}
        {inv.has.info && (
          <Sec id={S.info}>
            <Head label={t.info} title={t.infoTitle} />
            <ul className="mx-auto max-w-[380px]">
              {inv.info.map((it, i) => (
                <li key={i} {...rv("rise", i * 80)} className="py-5 text-center" style={i ? { borderTop: `1px solid ${LINE}` } : undefined}>
                  <p style={{ ...caps, fontSize: 10, color: BLUE }}>{it.title}</p>
                  <p className="mt-2 text-[15.5px] leading-relaxed">{it.text}</p>
                </li>
              ))}
            </ul>
            {inv.tel && (
              <div className="mt-8 text-center">
                <InkButton href={inv.tel}>☎ {t.call} · {inv.phone}</InkButton>
              </div>
            )}
          </Sec>
        )}

        {/* ─── RSVP: airmail reply card with tick boxes ─── */}
        <Sec id={S.rsvp} style={{ background: band }}>
          <Head label={t.rsvp} title={t.rsvpTitle} />
          <div ref={rsvpBox} {...rv("rise")} className="relative mx-auto max-w-[390px] overflow-hidden rounded-[10px]" style={{ background: PAPER, boxShadow: "0 26px 50px -30px rgba(31,45,77,0.5)" }}>
            <div aria-hidden className="h-[7px]" style={{ background: AIRMAIL }} />
            <div className="px-6 py-8">
              {rsvp.done ? (
                <div className="py-4 text-center">
                  <div className="mx-auto w-fit lettre-press">
                    <Seal initials={initials} size={84} />
                  </div>
                  <p className="mt-5" style={{ fontFamily: DISPLAY, fontStyle: "italic", fontSize: 40, color: NAVY }}>{rsvp.t.thanks}</p>
                  <p className="mt-1" style={{ color: MUTED }}>{rsvp.t.received}</p>
                  <button type="button" onClick={rsvp.again} className="mt-5" style={{ ...caps, fontSize: 10, color: BLUE }}>{rsvp.t.another}</button>
                </div>
              ) : (
                <>
                  <p className="text-center text-[14.5px] leading-relaxed" style={{ color: MUTED }}>{t.rsvpHint}</p>
                  <label className="mt-7 block" style={{ ...caps, fontSize: 10, color: BLUE }}>
                    {rsvp.t.name}
                    <input
                      value={rsvp.name}
                      onChange={(e) => rsvp.setName(e.target.value)}
                      placeholder={rsvp.t.namePlaceholder}
                      className="mt-2 block w-full bg-transparent px-1 py-2.5 outline-none placeholder:text-[rgba(107,115,131,0.55)]"
                      style={{ fontFamily: DISPLAY, fontStyle: "italic", fontSize: 22, letterSpacing: 0, textTransform: "none", color: NAVY, borderBottom: `1px solid ${NAVY}` }}
                    />
                  </label>
                  <p className="mt-8" style={{ ...caps, fontSize: 10, color: BLUE }}>{rsvp.t.question}</p>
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
                          <span className="relative h-6 w-6 shrink-0 rounded-[5px] transition-colors duration-300" style={{ border: `1.5px solid ${on ? NAVY : "rgba(31,45,77,0.35)"}`, background: on ? NAVY : "transparent" }}>
                            <svg aria-hidden viewBox="0 0 24 24" className="absolute inset-0 h-full w-full">
                              <path d="M6 12.5 L10.3 16.6 L18.2 8" pathLength={1} fill="none" stroke={IVORY} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" style={{ strokeDasharray: 1, strokeDashoffset: on ? 0 : 1, transition: "stroke-dashoffset 0.45s ease 0.08s" }} />
                            </svg>
                          </span>
                          <span>
                            <span className="block text-[15.5px] font-medium" style={{ color: NAVY }}>{o.label}</span>
                            {o.desc && <span className="block text-[15px] italic" style={{ fontFamily: DISPLAY, color: MUTED }}>{o.desc}</span>}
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
                    style={{ ...caps, fontSize: 11.5, color: IVORY, background: rsvp.canSubmit || rsvp.loading ? NAVY : OFF }}
                  >
                    {rsvp.loading ? rsvp.t.sending : rsvp.t.send}
                  </button>
                </>
              )}
            </div>
            <div aria-hidden className="h-[7px]" style={{ background: AIRMAIL }} />
          </div>
        </Sec>

        {/* ─── WISHES: notes on lined paper ─── */}
        <Sec id={S.wishes}>
          <Head label={t.wishes} title={t.wishesTitle} />
          <div className="mx-auto max-w-[400px] space-y-4">
            {wishes.list.length === 0 && (
              <p {...rv("fade")} className="rounded-[10px] px-6 py-7 text-center italic" style={{ fontFamily: DISPLAY, fontSize: 20, color: MUTED, border: `1px dashed ${LINE}` }}>
                {wishes.t.empty}
              </p>
            )}
            {(showAll ? wishes.list : wishes.list.slice(0, 4)).map((m, i) => (
              <figure
                key={m.id}
                {...rv("rise", Math.min(i, 3) * 70)}
                className="rounded-[8px] px-5 pt-4 pb-4"
                style={{
                  background: PAPER,
                  backgroundImage: "repeating-linear-gradient(180deg, transparent 0 29px, rgba(94,118,153,0.2) 29px 30px)",
                  backgroundPosition: "0 9px",
                  boxShadow: "0 14px 28px -22px rgba(31,45,77,0.55)",
                  rotate: `${i % 2 ? 0.6 : -0.6}deg`,
                }}
              >
                <p className="whitespace-pre-line break-words italic" style={{ fontFamily: DISPLAY, fontSize: 18, lineHeight: "30px", color: NAVY }}>{m.message}</p>
                <figcaption className="mt-2 flex items-center justify-between text-[12.5px]">
                  <span className="font-semibold" style={{ color: NAVY }}>— {m.sender_name}</span>
                  <span style={{ color: MUTED }}>{wishes.date(m.created_at)}</span>
                </figcaption>
              </figure>
            ))}
            {wishes.list.length > 4 && (
              <button type="button" onClick={() => setShowAll((v) => !v)} className="block w-full pt-1 text-center text-[13px] font-semibold underline underline-offset-4" style={{ color: NAVY }}>
                {showAll ? wishes.t.less : wishes.t.more(wishes.list.length - 4)}
              </button>
            )}
          </div>

          <div {...rv("rise")} className="mx-auto mt-10 max-w-[400px]">
            <input
              value={wishes.name}
              onChange={(e) => wishes.setName(e.target.value)}
              placeholder={wishes.t.namePlaceholder}
              aria-label={wishes.t.name}
              className="w-full bg-transparent px-1 py-3 outline-none placeholder:text-[rgba(107,115,131,0.6)]"
              style={field}
            />
            <textarea
              value={wishes.text}
              onChange={(e) => wishes.setText(e.target.value)}
              placeholder={wishes.t.messagePlaceholder}
              aria-label={wishes.t.message}
              rows={3}
              maxLength={WISH_MAX}
              className="mt-2 w-full resize-none bg-transparent px-1 py-3 outline-none placeholder:text-[rgba(107,115,131,0.6)]"
              style={field}
            />
            <div className="mt-4 flex items-center justify-between">
              <span className="text-[12px]" style={{ color: wishes.error ? "#B4232F" : BLUE }}>
                {wishes.error || (wishes.sent ? wishes.t.sent : `${wishes.text.length}/${WISH_MAX}`)}
              </span>
              <button type="button" onClick={wishes.submit} disabled={!wishes.canSubmit} className="rounded-full px-7 py-3 transition-colors duration-300" style={{ ...caps, fontSize: 11, color: IVORY, background: wishes.canSubmit || wishes.loading ? NAVY : OFF }}>
                {wishes.loading ? wishes.t.sending : wishes.t.send}
              </button>
            </div>
          </div>
        </Sec>

        {/* ─── FOOTER: navy, with a gold seal ─── */}
        <footer className="relative pb-28 text-center" style={{ background: NAVY, color: IVORY }}>
          <div aria-hidden className="h-[7px]" style={{ background: AIRMAIL, opacity: 0.9 }} />
          <div className="px-6 pt-14">
            <div {...rv("fade")} data-rv-side="none" className="mx-auto w-fit">
              <div className="lettre-press-rv">
                <Seal initials={initials} size={96} wax="gold" />
              </div>
            </div>
            <p className="mt-6" style={{ fontFamily: DISPLAY, fontStyle: "italic", fontSize: 32, lineHeight: 1.15 }}>{t.footer}</p>
            <p className="mt-3" style={{ ...caps, fontSize: 10, color: GOLD_SOFT }}>{inv.coupleLine}</p>
            <FooterNote
              t={t}
              className="mx-auto mt-12 max-w-[320px]"
              theme={{
                color: IVORY,
                muted: "rgba(247,244,238,0.62)",
                accent: GOLD_SOFT,
                line: "rgba(226,203,155,0.3)",
                font: SANS,
                display: DISPLAY,
                displayStyle: { fontStyle: "italic", fontSize: 28, color: IVORY },
                button: { background: GOLD_SOFT, color: NAVY, borderRadius: 999 },
              }}
            />
          </div>
        </footer>
      </div>

      {view !== null && <Lightbox urls={inv.gallery} index={view} onClose={() => setView(null)} onIndex={setView} closeLabel={t.close} />}
    </div>
  );
}
