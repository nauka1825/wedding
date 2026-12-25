"use client";

/**
 * Riviera — a Mediterranean garden wedding. White walls, cobalt ceramic
 * tiles (generated on canvas) and lemon yellow, with lemon branches, olive
 * leaves and small white blossoms that grow in between sections. Photos are
 * whole, with soft rounded corners; the date sits on a cobalt card edged
 * with painted tiles.
 * Forum + Mulish with Spectral italics. RSVP as tile buttons, wishes as
 * postcards with stamps.
 */
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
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
import { burstConfetti, CanvasFx, tileUrl, useTexture } from "../kit/canvas";
import { PaymentLock } from "../kit/nav";

const WHITE = "#FFFFFF";
const WALL = "#F7F9FD";
const COBALT = "#1F4FA3";
const SKY = "#DCE8F7";
const LEMON = "#F2C94C";
const LEMON_DEEP = "#D9A92E";
const OLIVE = "#6F8B4E";
const OLIVE_LIGHT = "#9DB27A";
const INK = "#10223F";
const MUTED = "#5B6B85";

const ROMAN = "'Forum', 'Cormorant Garamond', serif";
const SANS = "'Mulish', system-ui, sans-serif";
const ITALIC = "'Spectral', Georgia, serif";
const FONTS =
  "@import url('https://fonts.googleapis.com/css2?family=Forum&family=Mulish:wght@400;500;600;700;800&family=Spectral:ital,wght@1,300;1,400;1,500&display=swap');" +
  // the lemon branch grows when it scrolls in (or on load with -in)
  "@keyframes riv-draw { from { stroke-dashoffset: 1; } }" +
  ".riv-draw, .riv-draw-in { stroke-dasharray: 1; stroke-dashoffset: 0; }" +
  ".riv-draw-in { animation: riv-draw 1.6s cubic-bezier(0.45, 0, 0.2, 1) var(--dd, 0ms) both; }" +
  ".riv-draw { transition: stroke-dashoffset 1.6s cubic-bezier(0.45, 0, 0.2, 1); }" +
  "[data-reveal]:not([data-shown]) .riv-draw { stroke-dashoffset: 1; }" +
  "@keyframes riv-pop { from { opacity: 0; scale: 0.2; } }" +
  ".riv-pop, .riv-pop-in { transform-box: fill-box; transform-origin: center; }" +
  ".riv-pop-in { animation: riv-pop 0.7s cubic-bezier(0.3, 1.5, 0.5, 1) calc(var(--li) * 90ms + var(--dd, 0ms) + 400ms) both; }" +
  ".riv-pop { transition: opacity 0.5s ease calc(var(--li) * 90ms + 400ms), scale 0.7s cubic-bezier(0.3, 1.5, 0.5, 1) calc(var(--li) * 90ms + 400ms); }" +
  "[data-reveal]:not([data-shown]) .riv-pop { opacity: 0; scale: 0.2; }" +
  "@media (prefers-reduced-motion: reduce) { .riv-draw, .riv-draw-in, .riv-pop, .riv-pop-in { animation: none !important; transition: none !important; stroke-dashoffset: 0 !important; opacity: 1 !important; scale: 1 !important; } }";

const HEART = "M12 21.2l-1.45-1.32C5.4 15.2 2 12.12 2 8.35 2 5.27 4.42 2.85 7.5 2.85c1.74 0 3.41.81 4.5 2.09 1.09-1.28 2.76-2.09 4.5-2.09 3.08 0 5.5 2.42 5.5 5.5 0 3.77-3.4 6.85-8.55 11.54L12 21.2z";
const LEAF = "M0 0 C5 -6 16 -7 24 0 C16 7 5 6 0 0 Z";
const LEMON_SHAPE = "M-13 0 C-12 -6 -6 -9 0 -9 C6 -9 12 -6 13 0 C12 6 6 9 0 9 C-6 9 -12 6 -13 0 Z";

/** Leaves along the right half of the branch (the left half is a mirror). */
const BRANCH_LEAVES = [
  { x: 134, y: 21, rot: -32 },
  { x: 146, y: 19, rot: 28 },
  { x: 160, y: 15, rot: -38 },
  { x: 174, y: 15, rot: 24 },
  { x: 190, y: 16, rot: -30 },
  { x: 204, y: 13, rot: 26 },
  { x: 216, y: 10, rot: -20 },
];
const BLOSSOMS = [
  { x: 168, y: 6 },
  { x: 226, y: 20 },
];

function Blossom({ x, y, k }: { x: number; y: number; k: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="riv-pop" style={{ ["--li" as string]: k } as CSSProperties}>
        {[0, 72, 144, 216, 288].map((a) => (
          <circle key={a} cx={3.2 * Math.cos((a * Math.PI) / 180)} cy={3.2 * Math.sin((a * Math.PI) / 180)} r={2.6} fill={WHITE} stroke={SKY} strokeWidth={0.6} />
        ))}
        <circle r={1.5} fill={LEMON} />
      </g>
    </g>
  );
}

function Lemon({ x, y, rot, k }: { x: number; y: number; rot: number; k: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <g className="riv-pop" style={{ ["--li" as string]: k } as CSSProperties}>
        <path d={LEMON_SHAPE} fill={LEMON} stroke={LEMON_DEEP} strokeWidth={0.8} />
        <ellipse cx={-3} cy={-3.5} rx={5} ry={2.2} fill={WHITE} opacity={0.55} />
      </g>
    </g>
  );
}

/** A lemon branch with olive leaves and blossoms, two lemons hanging in the
 *  middle. Replaces the old sea waves between sections. */
function LemonBranch({ width = 270, className = "" }: { width?: number; className?: string }) {
  return (
    <div {...rv("fade")} data-rv-side="none" className={className}>
      <svg aria-hidden viewBox="0 0 240 64" width={width} height={(width * 64) / 240} className="mx-auto block overflow-visible">
        {[1, -1].map((m) => (
          <g key={m} transform={m < 0 ? "translate(240 0) scale(-1 1)" : undefined}>
            <path d="M120 22 C140 20 158 14 180 15 C198 16 212 11 230 6" pathLength={1} className="riv-draw" fill="none" stroke={OLIVE} strokeWidth={1.4} strokeLinecap="round" />
            {BRANCH_LEAVES.map((l, i) => (
              <g key={i} transform={`translate(${l.x} ${l.y}) rotate(${l.rot}) scale(0.72)`}>
                <path d={LEAF} className="riv-pop" fill={i % 2 ? OLIVE_LIGHT : OLIVE} style={{ ["--li" as string]: i } as CSSProperties} />
              </g>
            ))}
            {BLOSSOMS.map((b, i) => (
              <Blossom key={i} x={b.x} y={b.y} k={4 + i * 2} />
            ))}
          </g>
        ))}
        <path d="M117 22 L109 33 M123 22 L131 35" fill="none" stroke={OLIVE} strokeWidth={1.1} strokeLinecap="round" />
        <Lemon x={106} y={42} rot={-24} k={2} />
        <Lemon x={134} y={44} rot={20} k={3} />
      </svg>
    </div>
  );
}

function Head({ kicker, title }: { kicker?: string; title: string }) {
  return (
    <div className="mb-9 text-center">
      {kicker && (
        <p {...rv("fade")} style={{ fontFamily: ITALIC, fontStyle: "italic", fontSize: 20, color: COBALT }}>
          {kicker}
        </p>
      )}
      <RevealWords as="h2" text={title} style={{ fontFamily: ROMAN, fontSize: fitFont(title, "40px", EM.forum + 0.02), lineHeight: 1.05, color: INK, marginTop: 6, letterSpacing: "0.02em" }} />
      <div {...rv("zoom")} className="mx-auto mt-4 flex w-20 items-center justify-center gap-2">
        <span className="h-1.5 w-1.5 rotate-45" style={{ background: LEMON }} />
        <svg aria-hidden viewBox="0 0 24 24" width={13} height={13} fill={COBALT}><path d={HEART} /></svg>
        <span className="h-1.5 w-1.5 rotate-45" style={{ background: LEMON }} />
      </div>
    </div>
  );
}

function Btn({ href, children, external, lemon }: { href: string; children: ReactNode; external?: boolean; lemon?: boolean }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-[13px] font-extrabold uppercase tracking-[0.12em] transition-transform active:scale-95"
      style={{ background: lemon ? LEMON : COBALT, color: lemon ? INK : WHITE, fontFamily: SANS }}
    >
      {children}
    </a>
  );
}

/** Perforated postage-stamp edge: a solid core plus four edge strips, each
 *  with half-circle bites spaced evenly ("round") along that edge. */
const STAMP_MASK = [
  "linear-gradient(#000 0 0) 6px 6px / calc(100% - 12px) calc(100% - 12px) no-repeat",
  "radial-gradient(circle 4px at 50% 0, transparent 97%, #000) left top / 12px 6px round no-repeat",
  "radial-gradient(circle 4px at 50% 100%, transparent 97%, #000) left bottom / 12px 6px round no-repeat",
  "radial-gradient(circle 4px at 0 50%, transparent 97%, #000) left top / 6px 12px no-repeat round",
  "radial-gradient(circle 4px at 100% 50%, transparent 97%, #000) right top / 6px 12px no-repeat round",
].join(", ");
const stamp: CSSProperties = { WebkitMask: STAMP_MASK, mask: STAMP_MASK };
const photoShadow = "0 22px 40px -26px rgba(16,34,63,0.55)";

export default function Riviera({ wedding, defaultLang = "kk" }: { wedding: Wedding; defaultLang?: Lang }) {
  // The language is chosen on the opening screen (WeddingLanguageGate).
  const lang = defaultLang;
  const inv = buildInvite(wedding, lang, "akhbosaga");
  const t = inv.t;
  const tile = useTexture(() => tileUrl(COBALT, WALL, LEMON, 88), []);
  const tileBg: CSSProperties = tile ? { backgroundImage: `url(${tile})`, backgroundSize: "44px 44px" } : { background: SKY };
  const [view, setView] = useState<number | null>(null);
  const rsvpBox = useRef<HTMLDivElement>(null);
  const rsvp = useRsvp(inv.id, inv.lang, inv.kind, () => burstConfetti([COBALT, LEMON, SKY, WHITE, OLIVE_LIGHT], rsvpBox.current));
  const wishes = useWishes(inv.id, inv.lang, inv.kind);
  const [showAll, setShowAll] = useState(false);
  const canSend = rsvp.canSubmit || rsvp.loading;

  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ background: WALL, color: INK, fontFamily: SANS }}>
      <StaticCss css={FONTS} />
      {inv.locked && <PaymentLock text={t.locked} font={ROMAN} />}
      <FloatingMusic src={inv.song} color={WHITE} background={COBALT} />

      {/* ─── HERO ─── */}
      <header id={S.hero} className="relative overflow-hidden pb-6">
        <CanvasFx kind="petals" colors={[WHITE, "#FFF1BF", SKY]} density={0.5} style={softBottom} />
        <HeroPhoto src={inv.mainPhoto} fallback={SKY} fade fadeHeight={30} />
        <div className="relative px-6 text-center">
          {inv.date && (
            <span className="absolute -top-20 right-5 z-10 flex h-[72px] w-[72px] items-center justify-center rounded-full text-center deco-bob" style={{ background: LEMON, color: INK, fontFamily: ROMAN, fontSize: 16, lineHeight: 1.05, boxShadow: "0 8px 18px -8px rgba(0,0,0,0.35)" }}>
              {pad2(inv.date.day)}
              <br />
              {pad2(inv.date.month + 1)}
            </span>
          )}
          <h1 className="relative hero-in" style={{ fontFamily: ROMAN, fontSize: fitFont(inv.names, "clamp(46px, 13vw, 62px)", EM.forum + 0.02), lineHeight: 1, letterSpacing: "0.02em", ["--d" as string]: "250ms" }}>
            {inv.names[0]}
            {inv.names[1] && (
              <>
                <span className="block" style={{ fontFamily: ITALIC, fontStyle: "italic", fontSize: 30, color: LEMON, WebkitTextStroke: `0.6px ${COBALT}` }}>
                  &amp;
                </span>
                {inv.names[1]}
              </>
            )}
          </h1>
          {inv.date && (
            <p className="mt-4 hero-in text-[13px] font-extrabold uppercase tracking-[0.3em]" style={{ color: MUTED, ["--d" as string]: "450ms" }}>
              {inv.dateLong}
            </p>
          )}
        </div>
        <LemonBranch className="mt-8" />
      </header>

      {/* ─── INVITATION ─── */}
      <section id={S.invite} className="relative px-5 pt-8 pb-14 scroll-mt-4">
        <div {...rv("rise")} className="mx-auto max-w-[400px] rounded-[22px] p-2" style={{ ...tileBg, boxShadow: "0 22px 40px -30px rgba(16,34,63,0.5)" }}>
          <div className="rounded-[16px] px-6 py-8 text-center" style={{ background: WHITE }}>
            {inv.invitation.split("\n").map((line, i) => (
              <p key={i} className={i ? "mt-3" : ""} style={{ fontSize: i ? 15.5 : 17, lineHeight: 1.75, fontWeight: i ? 500 : 800, color: i ? MUTED : INK }}>
                {line}
              </p>
            ))}
            {inv.organizer && (
              <p className="mt-6" style={{ fontFamily: ITALIC, fontStyle: "italic", fontSize: 21, color: COBALT }}>
                {t.hosts}: {inv.organizer}
              </p>
            )}
          </div>
        </div>
        {inv.extraPhoto && (
          <img {...rv("zoom")} src={inv.extraPhoto} alt="" loading="lazy" className="mx-auto mt-10 block aspect-[4/5] w-full max-w-[400px] rounded-[24px] object-cover" style={{ boxShadow: photoShadow }} />
        )}
      </section>

      {/* ─── DATE: a cobalt card edged with painted tiles ─── */}
      {inv.date && (
        <section id={S.date} className="relative px-5 py-14 scroll-mt-4" style={{ background: WHITE }}>
          <Head kicker={t.date} title={t.save} />
          <div {...rv("zoom")} data-rv-side="none" className="mx-auto w-[84%] max-w-[320px] overflow-hidden rounded-[24px]" style={{ background: COBALT, boxShadow: "0 26px 44px -28px rgba(31,79,163,0.8)" }}>
            <div className="h-4" style={tileBg} />
            <div className="flex flex-col items-center px-5 pt-8 pb-8 text-center" style={{ color: WHITE }}>
              <span className="text-[12px] font-extrabold uppercase tracking-[0.3em]">{inv.weekday}</span>
              <div className="mt-3 flex w-full items-center gap-4">
                <span className="h-px flex-1" style={{ background: "rgba(255,255,255,0.35)" }} />
                <span style={{ fontFamily: ROMAN, fontSize: 104, lineHeight: 0.95 }}>{inv.date.day}</span>
                <span className="h-px flex-1" style={{ background: "rgba(255,255,255,0.35)" }} />
              </div>
              <span className="mt-1" style={{ fontFamily: ITALIC, fontStyle: "italic", fontSize: 26, color: LEMON }}>{inv.month}</span>
              <span className="mt-3 inline-flex items-center gap-2.5 text-[12px] font-bold tracking-[0.3em]">
                {inv.date.year}
                {inv.date.time && (
                  <>
                    <svg aria-hidden viewBox="0 0 24 24" width={11} height={11} fill={LEMON}><path d={HEART} /></svg>
                    {inv.date.time}
                  </>
                )}
              </span>
            </div>
            <div className="h-4" style={tileBg} />
          </div>
          <LiveCountdown date={inv.date?.date}>
            {(cd) => cd && cd.state !== "past" && (
            <div {...rv("rise", 100)} className="mt-10 tabular-nums">
              <p className="text-center text-[12px] font-extrabold uppercase tracking-[0.24em]" style={{ color: MUTED }}>{cd.state === "today" ? t.today : t.countdown}</p>
              {cd.state === "before" && (
                <div className="mx-auto mt-4 grid max-w-[360px] grid-cols-4 gap-2">
                  {cd.parts.map((v, i) => (
                    <div key={i} className="relative overflow-hidden rounded-xl text-center" style={{ background: WALL, border: `1.5px solid ${SKY}` }}>
                      <div className="h-2" style={tileBg} />
                      <p className="pt-2" style={{ fontFamily: ROMAN, fontSize: 32, color: COBALT, lineHeight: 1.1 }}>{i ? pad2(v) : v}</p>
                      <p className="pb-2 text-[10px] font-bold uppercase tracking-[0.14em]" style={{ color: MUTED }}>{t.unitsShort[i]}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
            )}
          </LiveCountdown>
        </section>
      )}

      {/* ─── PROGRAM: time badges ─── */}
      {inv.has.program && (
        <section id={S.program} className="relative px-5 py-14 scroll-mt-4">
          <Head kicker={t.program} title={t.programFull} />
          <div className="mx-auto max-w-[400px] space-y-2.5">
            {inv.program.map((p, i) => (
              <div key={i} {...rv("rise", i * 80)} className="flex items-center gap-4 rounded-2xl p-2.5 pr-4" style={{ background: WHITE, border: `1.5px solid ${SKY}` }}>
                <span className="flex h-12 min-w-[72px] items-center justify-center rounded-xl px-2" style={{ background: i % 2 ? LEMON : COBALT, color: i % 2 ? INK : WHITE, fontFamily: ROMAN, fontSize: 21 }}>
                  {p.time || "♡"}
                </span>
                <span className="text-[15.5px] font-bold leading-snug">{p.title}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <LemonBranch />

      {/* ─── VENUE ─── */}
      {inv.has.venue && (
        <section id={S.venue} className="relative px-5 py-14 scroll-mt-4">
          <Head kicker={t.venue} title={inv.venueName ?? t.venueFull} />
          {inv.venuePhoto && (
            <img {...rv("zoom")} src={inv.venuePhoto} alt="" loading="lazy" className="mx-auto block aspect-[4/3] w-full max-w-[400px] rounded-[24px] object-cover" style={{ boxShadow: photoShadow }} />
          )}
          {inv.venueAddress && <p {...rv("fade")} className="mt-6 text-center text-[16px] font-semibold" style={{ color: INK }}>{inv.venueAddress}</p>}
          {inv.location.mapsUrl && (
            <div className="mt-7 text-center">
              <Btn href={inv.location.mapsUrl} external>{t.route} →</Btn>
            </div>
          )}
        </section>
      )}

      {/* ─── COUPLE ─── */}
      {inv.has.couple && (
        <section id={S.couple} className="relative px-5 py-14 scroll-mt-4" style={{ background: WHITE }}>
          <Head kicker={t.couple} title={inv.coupleLine} />
          {inv.couple.length > 0 && (
            <div className={`mx-auto grid max-w-[400px] gap-4 ${inv.couple.length === 2 ? "grid-cols-2" : "max-w-[220px] grid-cols-1"}`}>
              {inv.couple.map((p, i) => (
                <figure key={i} {...rv("rise", i * 120)} className="text-center">
                  {p.photo ? (
                    <img src={p.photo} alt={p.name} loading="lazy" className="block aspect-[3/4] w-full rounded-[22px] object-cover" style={{ boxShadow: photoShadow }} />
                  ) : (
                    <div className="aspect-[3/4] rounded-[22px]" style={{ background: SKY }} />
                  )}
                  <figcaption className="mt-3">
                    <p style={{ fontFamily: ROMAN, fontSize: fitFont(p.name, "24px", EM.forum, 64, 2) }}>{p.name}</p>
                    {p.link && (
                      <a href={p.link} target="_blank" rel="noopener noreferrer" className="text-[12px] font-bold" style={{ color: COBALT }}>
                        {p.handle}
                      </a>
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
          {inv.poem && (
            <blockquote {...rv("blur")} className="mx-auto mt-10 max-w-[340px] text-center" style={{ fontFamily: ITALIC, fontStyle: "italic", fontSize: 21, lineHeight: 1.55, color: COBALT }}>
              {inv.poem.split("\n").map((l, i) => (
                <span key={i} className="block">{l}</span>
              ))}
            </blockquote>
          )}
        </section>
      )}

      {/* ─── GALLERY: whole photos, soft corners ─── */}
      {inv.has.gallery && (
        <section id={S.gallery} className="relative px-5 py-14 scroll-mt-4">
          <Head kicker={t.gallery} title={t.galleryTitle} />
          <div className="mx-auto grid max-w-[420px] grid-cols-2 gap-3">
            {inv.gallery.map((src, i) => {
              const wide = i % 3 === 0 || (i % 3 === 1 && i === inv.gallery.length - 1);
              return (
                <button key={i} type="button" onClick={() => setView(i)} {...rv("zoom", (i % 3) * 90)} className={`block overflow-hidden rounded-[20px] ${wide ? "col-span-2" : ""}`} style={{ boxShadow: photoShadow }}>
                  <img src={src} alt="" loading="lazy" className={`block w-full object-cover ${wide ? "aspect-[4/3]" : "aspect-[3/4]"}`} />
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* ─── INFO ─── */}
      {inv.has.info && (
        <section id={S.info} className="relative px-5 py-14 scroll-mt-4" style={{ background: WHITE }}>
          <Head kicker={t.info} title={t.infoTitle} />
          <ul className="mx-auto max-w-[420px] space-y-3">
            {inv.info.map((it, i) => (
              <li key={i} {...rv("rise", i * 80)} className="flex gap-4 rounded-2xl p-4" style={{ background: WALL, border: `1.5px solid ${SKY}` }}>
                <span className="h-11 w-11 shrink-0 rounded-lg" style={tileBg} />
                <div>
                  <p className="text-[12px] font-extrabold uppercase tracking-[0.14em]" style={{ color: COBALT }}>{it.title}</p>
                  <p className="mt-1 text-[15px] leading-relaxed">{it.text}</p>
                </div>
              </li>
            ))}
          </ul>
          {inv.tel && (
            <div className="mt-7 text-center">
              <Btn href={inv.tel} lemon>☎ {inv.phone}</Btn>
            </div>
          )}
        </section>
      )}

      {/* ─── RSVP: tiles ─── */}
      <section id={S.rsvp} className="relative px-3 pt-12 pb-6 scroll-mt-4">
        <div className="rounded-[34px] px-5 py-12" style={{ background: COBALT, color: WHITE, boxShadow: "0 30px 60px -40px rgba(31,79,163,0.9)" }}>
          <div className="mb-9 text-center">
            <p style={{ fontFamily: ITALIC, fontStyle: "italic", fontSize: 20, color: LEMON }}>{t.rsvp}</p>
            <h2 style={{ fontFamily: ROMAN, fontSize: 40, lineHeight: 1.05, marginTop: 6 }}>{t.rsvpTitle}</h2>
          </div>
          <div ref={rsvpBox} {...rv("rise")} className="mx-auto max-w-[400px]">
            {rsvp.done ? (
              <div className="rounded-[28px] p-8 text-center" style={{ background: WHITE, color: INK }}>
                <svg aria-hidden viewBox="0 0 24 24" width={48} height={48} fill={COBALT} className="mx-auto block heart-beat"><path d={HEART} /></svg>
                <p className="mt-4" style={{ fontFamily: ROMAN, fontSize: 40, color: COBALT }}>{rsvp.t.thanks}</p>
                <p className="mt-1" style={{ color: MUTED }}>{rsvp.t.received}</p>
                <button type="button" onClick={rsvp.again} className="mt-5 text-[13px] font-bold underline" style={{ color: COBALT }}>{rsvp.t.another}</button>
              </div>
            ) : (
              <>
                <p className="text-center text-[15px]" style={{ color: "rgba(255,255,255,0.78)" }}>{t.rsvpHint}</p>
                <input
                  value={rsvp.name}
                  onChange={(e) => rsvp.setName(e.target.value)}
                  placeholder={rsvp.t.namePlaceholder}
                  aria-label={rsvp.t.name}
                  className="mt-6 w-full rounded-full px-6 py-4 text-[16px] font-semibold outline-none"
                  style={{ background: WHITE, color: INK }}
                />
                <p className="mt-7 text-center text-[12px] font-extrabold uppercase tracking-[0.22em]" style={{ color: LEMON }}>{rsvp.t.question}</p>
                <div role="radiogroup" className="mt-3 grid grid-cols-3 gap-2.5">
                  {rsvp.t.options.map((o) => {
                    const on = rsvp.status === o.value;
                    return (
                      <button
                        key={o.value}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => rsvp.setStatus(o.value)}
                        className="relative aspect-square overflow-hidden rounded-2xl p-1.5 transition-transform"
                        style={{ ...(on ? tileBg : { background: "rgba(255,255,255,0.12)" }), transform: on ? "scale(1.04)" : "none" }}
                      >
                        <span className="flex h-full w-full flex-col items-center justify-center rounded-xl px-1 text-center" style={{ background: on ? WHITE : "transparent", color: on ? COBALT : WHITE }}>
                          <span className="text-[14px] font-extrabold leading-tight">{o.label}</span>
                          <span className="mt-1 text-[10.5px] font-semibold opacity-75">{o.desc}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
                {rsvp.error && <p className="mt-3 text-center text-[13px] text-red-200">{rsvp.error}</p>}
                <button
                  type="button"
                  onClick={rsvp.submit}
                  disabled={!rsvp.canSubmit}
                  className="mt-7 w-full rounded-full py-4 text-[14px] font-extrabold uppercase tracking-[0.16em] transition-colors duration-300"
                  style={{ background: canSend ? LEMON : "rgba(255,255,255,0.16)", color: canSend ? INK : "rgba(255,255,255,0.6)" }}
                >
                  {rsvp.loading ? rsvp.t.sending : rsvp.t.send}
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ─── WISHES: postcards ─── */}
      <section id={S.wishes} className="relative px-5 py-14 scroll-mt-4">
        <Head kicker={t.wishes} title={t.wishesTitle} />
        <div {...rv("rise")} className="mx-auto grid max-w-[420px] grid-cols-[1fr_92px] gap-4 rounded-md p-4" style={{ background: "#FFFDF6", boxShadow: "0 16px 30px -16px rgba(16,34,63,0.35)", border: "1px solid #EDE6D3" }}>
          <textarea
            value={wishes.text}
            onChange={(e) => wishes.setText(e.target.value)}
            placeholder={wishes.t.messagePlaceholder}
            aria-label={wishes.t.message}
            rows={6}
            maxLength={WISH_MAX}
            className="resize-none bg-transparent pr-3 text-[15px] leading-relaxed outline-none"
            style={{ fontFamily: ITALIC, fontStyle: "italic", borderRight: "1px solid #E2D9C2" }}
          />
          <div className="flex flex-col">
            <div className="ml-auto h-[86px] w-[72px] p-1.5" style={{ ...stamp, background: COBALT }}>
              <div className="h-full w-full" style={tileBg} />
            </div>
            <input
              value={wishes.name}
              onChange={(e) => wishes.setName(e.target.value)}
              placeholder={wishes.t.namePlaceholder}
              aria-label={wishes.t.name}
              className="mt-auto w-full bg-transparent py-1 text-[13px] font-bold outline-none"
              style={{ borderBottom: "1px solid #CFC5AC" }}
            />
          </div>
        </div>
        <div className="mx-auto mt-3 flex max-w-[420px] items-center justify-between">
          <span className="text-[12px] font-semibold" style={{ color: wishes.error ? "#b91c1c" : COBALT }}>
            {wishes.error || (wishes.sent ? wishes.t.sent : `${wishes.text.length}/${WISH_MAX}`)}
          </span>
          <button type="button" onClick={wishes.submit} disabled={!wishes.canSubmit} className="rounded-full px-6 py-3 text-[12.5px] font-extrabold uppercase tracking-[0.14em] disabled:opacity-40" style={{ background: COBALT, color: WHITE }}>
            {wishes.loading ? wishes.t.sending : `${wishes.t.send} ✉`}
          </button>
        </div>

        <div className="mx-auto mt-10 max-w-[420px] space-y-4">
          {wishes.list.length === 0 && <p className="text-center" style={{ fontFamily: ITALIC, fontStyle: "italic", fontSize: 19, color: MUTED }}>{wishes.t.empty}</p>}
          {(showAll ? wishes.list : wishes.list.slice(0, 4)).map((m, i) => (
            <figure key={m.id} className="grid grid-cols-[1fr_auto] gap-4 rounded-md p-4" style={{ background: "#FFFDF6", border: "1px solid #EDE6D3", transform: `rotate(${i % 2 ? 0.8 : -0.8}deg)`, boxShadow: "0 10px 20px -14px rgba(16,34,63,0.4)" }}>
              <p className="whitespace-pre-line break-words pr-3 text-[15px] leading-relaxed" style={{ fontFamily: ITALIC, fontStyle: "italic", borderRight: "1px solid #E2D9C2" }}>
                {m.message}
              </p>
              <figcaption className="flex w-[86px] flex-col items-end text-right">
                <span className="h-12 w-10 p-1" style={{ ...stamp, background: i % 2 ? LEMON : COBALT }}>
                  <span className="block h-full w-full" style={tileBg} />
                </span>
                <span className="mt-auto text-[13px] font-extrabold">{m.sender_name}</span>
                <span className="text-[11px]" style={{ color: MUTED }}>{wishes.date(m.created_at)}</span>
              </figcaption>
            </figure>
          ))}
          {wishes.list.length > 4 && (
            <button type="button" onClick={() => setShowAll((v) => !v)} className="mx-auto block text-[13px] font-bold underline" style={{ color: COBALT }}>
              {showAll ? wishes.t.less : wishes.t.more(wishes.list.length - 4)}
            </button>
          )}
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="relative pb-24">
        <LemonBranch className="mb-6" />
        <div className="rounded-t-[36px] px-6 pt-10 pb-6 text-center" style={{ background: COBALT, color: WHITE }}>
          <p style={{ fontFamily: ITALIC, fontStyle: "italic", fontSize: 20, color: LEMON }}>{t.withLove}</p>
          <p className="mt-1" style={{ fontFamily: ROMAN, fontSize: fitFont(inv.names, "40px", EM.forum), lineHeight: 1.05 }}>{inv.coupleLine}</p>
          <p className="mt-2 text-[14px]" style={{ color: "rgba(255,255,255,0.8)" }}>{t.footer}</p>
          <div className="mx-auto mt-8 max-w-[360px] rounded-[24px] px-6 pt-2 pb-7" style={{ background: WHITE, color: INK }}>
            <FooterNote
              t={t}
              className="mt-5"
              theme={{ color: INK, muted: MUTED, accent: "#E2574C", line: SKY, font: SANS, display: ROMAN, displayStyle: { color: COBALT, fontSize: 28 }, button: { background: COBALT, color: WHITE } }}
            />
          </div>
        </div>
        <div className="h-10 w-full" style={tileBg} />
      </footer>

      {view !== null && <Lightbox urls={inv.gallery} index={view} onClose={() => setView(null)} onIndex={setView} closeLabel={t.close} />}
    </div>
  );
}
