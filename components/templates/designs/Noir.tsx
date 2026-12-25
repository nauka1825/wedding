"use client";

/**
 * Noir — a black-tie wedding. Black, champagne gold and ivory, with warm
 * full-colour photographs: a gold laurel wreath around the couple's
 * monogram and around the date (it draws itself, leaf by leaf), interlocking
 * rings, falling petals over the hero, arched portraits, a gold RSVP and a
 * one-at-a-time slider for wishes. Prata with Raleway; Great Vibes only for
 * the Latin "&".
 */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Wedding } from "@/lib/supabase";
import FloatingMusic from "../FloatingMusic";
import Lightbox from "../Lightbox";
import { rv, RevealWords } from "../motion";
import { buildInvite, goTo, pad2, SECTION_IDS as S, type Lang } from "../kit/data";
import { useRsvp, useWishes, WISH_MAX } from "../kit/guests";
import { LiveCountdown, StaticCss } from "../kit/static";
import { FooterNote } from "../kit/footer";
import { EM, fitFont } from "../kit/fit";
import { burstConfetti, CanvasDivider, CanvasFx, grainUrl, useTexture } from "../kit/canvas";
import { PaymentLock, useScrolledPast } from "../kit/nav";

const BLACK = "#0C0C0D";
const PANEL = "#141416";
const GOLD = "#D9C3A0";
const GOLD_DEEP = "#B89968";
const IVORY = "#F3EEE6";
const MUTED = "rgba(243,238,230,0.6)";
const LINE = "rgba(217,195,160,0.28)";
const GOLD_FILL = "linear-gradient(135deg, #EEDFC2 0%, #D9C3A0 50%, #B89968 100%)";

const DISPLAY = "'Prata', 'Playfair', Georgia, serif";
const SANS = "'Raleway', system-ui, sans-serif";
const SCRIPT = "'Great Vibes', cursive"; // only for the Latin "&"
const FONTS =
  "@import url('https://fonts.googleapis.com/css2?family=Prata&family=Raleway:ital,wght@0,300;0,400;0,500;0,600;1,300&family=Great+Vibes&display=swap');" +
  // gold line art: drawn on load (-in) or when the nearest data-reveal block scrolls in
  "@keyframes noir-draw { from { stroke-dashoffset: 1; } }" +
  ".noir-draw, .noir-draw-in { stroke-dasharray: 1; stroke-dashoffset: 0; }" +
  ".noir-draw-in { animation: noir-draw 1.8s cubic-bezier(0.45, 0, 0.2, 1) var(--dd, 0ms) both; }" +
  ".noir-draw { transition: stroke-dashoffset 1.8s cubic-bezier(0.45, 0, 0.2, 1) var(--dd, 0ms); }" +
  "[data-reveal]:not([data-shown]) .noir-draw { stroke-dashoffset: 1; }" +
  // wreath leaves appear one after another along the branch
  "@keyframes noir-leaf { from { opacity: 0; } }" +
  ".noir-leaf-in { animation: noir-leaf 0.6s ease calc(var(--li) * 110ms + var(--dd, 0ms) + 300ms) both; }" +
  ".noir-leaf { transition: opacity 0.6s ease calc(var(--li) * 110ms + 300ms); }" +
  "[data-reveal]:not([data-shown]) .noir-leaf { opacity: 0; }" +
  "@media (prefers-reduced-motion: reduce) { .noir-draw, .noir-draw-in, .noir-leaf, .noir-leaf-in { animation: none !important; transition: none !important; stroke-dashoffset: 0 !important; opacity: 1 !important; } }";

// Raleway draws old-style figures ("18:oo") unless asked for lining ones
const caps: CSSProperties = { fontFamily: SANS, fontSize: 11, fontWeight: 600, letterSpacing: "0.32em", textTransform: "uppercase", fontVariantNumeric: "lining-nums" };
const HEART = "M12 21.2l-1.45-1.32C5.4 15.2 2 12.12 2 8.35 2 5.27 4.42 2.85 7.5 2.85c1.74 0 3.41.81 4.5 2.09 1.09-1.28 2.76-2.09 4.5-2.09 3.08 0 5.5 2.42 5.5 5.5 0 3.77-3.4 6.85-8.55 11.54L12 21.2z";
const LEAF = "M0 0 C3 -4.5 10 -5.5 15 0 C10 5.5 3 4.5 0 0 Z";

/** Two laurel branches curving up around a circle, from a small heart. */
const WREATH = (() => {
  const C = 100;
  const R = 76;
  const pt = (deg: number) => [C + R * Math.cos((deg * Math.PI) / 180), C + R * Math.sin((deg * Math.PI) / 180)] as const;
  const arc = (a0: number, a1: number) => {
    const [x0, y0] = pt(a0);
    const [x1, y1] = pt(a1);
    return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${R} ${R} 0 0 ${a1 > a0 ? 1 : 0} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  };
  const leaves: { x: number; y: number; rot: number; s: number; k: number }[] = [];
  // side 1 grows from the bottom up the left (angle rising), side -1 up the right
  for (const side of [1, -1]) {
    for (let k = 0; k < 10; k++) {
      const a = side === 1 ? 108 + k * 14 : 72 - k * 14;
      const [x, y] = pt(a);
      const dir = a + 90 * side;
      for (const tilt of [-40, 40]) leaves.push({ x, y, rot: dir + tilt, s: 1 - k * 0.035, k });
    }
  }
  return { stems: [arc(100, 244), arc(80, -64)], leaves };
})();

function Wreath({ size, onLoad = false, delay = 0, children }: { size: number; onLoad?: boolean; delay?: number; children?: ReactNode }) {
  const dd = { ["--dd" as string]: `${delay}ms` } as CSSProperties;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg aria-hidden viewBox="0 0 200 200" className="absolute inset-0 h-full w-full overflow-visible">
        {WREATH.stems.map((d, i) => (
          <path key={i} d={d} pathLength={1} className={onLoad ? "noir-draw-in" : "noir-draw"} fill="none" stroke={GOLD} strokeWidth={1.3} strokeLinecap="round" style={dd} />
        ))}
        {WREATH.leaves.map((l, i) => (
          <path
            key={i}
            d={LEAF}
            fill={i % 4 < 2 ? GOLD : GOLD_DEEP}
            transform={`translate(${l.x.toFixed(1)} ${l.y.toFixed(1)}) rotate(${l.rot.toFixed(1)}) scale(${l.s.toFixed(2)})`}
            className={onLoad ? "noir-leaf-in" : "noir-leaf"}
            style={{ ...dd, ["--li" as string]: l.k } as CSSProperties}
          />
        ))}
        <path d={HEART} fill={GOLD} transform="translate(93 168) scale(0.58)" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  );
}

/** The couple's initials: Prata letters with a script "&". */
function Monogram({ initials, size }: { initials: string[]; size: number }) {
  const [a, b] = initials;
  return (
    <span className="flex items-center" style={{ fontFamily: DISPLAY, fontSize: size, lineHeight: 1, color: IVORY }}>
      {a}
      {b && (
        <>
          <span className="mx-[0.12em]" style={{ fontFamily: SCRIPT, fontSize: size * 0.95, color: GOLD }}>&amp;</span>
          {b}
        </>
      )}
    </span>
  );
}

/** A small laurel sprig with a heart in the middle, above each heading. */
const SPRIG_LEAVES = [50, 38, 26].flatMap((x, k) => [
  { x, y: 13.5 - k * 0.6, rot: 205 },
  { x: x - 4, y: 13.5 - k * 0.6, rot: 155 },
]);
function Sprig() {
  return (
    <svg aria-hidden viewBox="0 0 140 28" width={118} height={24} className="mx-auto block overflow-visible">
      {[1, -1].map((m) => (
        <g key={m} transform={m < 0 ? "translate(140 0) scale(-1 1)" : undefined}>
          <path d="M60 14 C48 14 34 11 14 12.5" pathLength={1} className="noir-draw" fill="none" stroke={GOLD} strokeWidth={1.1} strokeLinecap="round" />
          {SPRIG_LEAVES.map((l, i) => (
            <path key={i} d={LEAF} fill={GOLD} transform={`translate(${l.x} ${l.y}) rotate(${l.rot}) scale(0.62)`} className="noir-leaf" style={{ ["--li" as string]: i } as CSSProperties} />
          ))}
        </g>
      ))}
      <path d={HEART} fill={GOLD} transform="translate(64.5 8.5) scale(0.46)" />
    </svg>
  );
}

/** Two interlocking rings with a small stone. */
function Rings({ size = 64 }: { size?: number }) {
  return (
    <svg aria-hidden viewBox="0 0 64 44" width={size} height={(size * 44) / 64} className="mx-auto block overflow-visible">
      <circle cx={24} cy={26} r={14} pathLength={1} className="noir-draw" fill="none" stroke={GOLD} strokeWidth={1.8} transform="rotate(-90 24 26)" />
      <circle cx={40} cy={26} r={14} pathLength={1} className="noir-draw" fill="none" stroke={GOLD_DEEP} strokeWidth={1.8} transform="rotate(90 40 26)" style={{ ["--dd" as string]: "400ms" } as CSSProperties} />
      <path d="M20 9 L24 4.5 L28 9 L24 13 Z" fill={IVORY} stroke={GOLD} strokeWidth={0.8} />
    </svg>
  );
}

function Head({ label, title }: { label?: string; title: string }) {
  return (
    <div className="mb-10 text-center">
      <div {...rv("fade")}>
        <Sprig />
      </div>
      {label && <p {...rv("fade", 100)} className="mt-4" style={{ ...caps, color: GOLD }}>{label}</p>}
      <RevealWords as="h2" text={title} style={{ fontFamily: DISPLAY, fontSize: fitFont(title, "34px", EM.prata), lineHeight: 1.18, color: IVORY, marginTop: label ? 12 : 16 }} />
    </div>
  );
}

function Sec({ id, children, style }: { id: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <section id={id} className="relative px-6 py-16 scroll-mt-4" style={style}>
      {children}
    </section>
  );
}

function GoldLink({ href, children, external }: { href: string; children: ReactNode; external?: boolean }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 transition-opacity active:opacity-80"
      style={{ ...caps, fontSize: 11, color: BLACK, background: GOLD_FILL, boxShadow: "0 12px 28px -14px rgba(217,195,160,0.6)" }}
    >
      {children}
    </a>
  );
}

const divider = <CanvasDivider kind="sparkle" colors={[GOLD, "#FFF3DC"]} height={56} />;

export default function Noir({ wedding, defaultLang = "kk" }: { wedding: Wedding; defaultLang?: Lang }) {
  // The language is chosen on the opening screen (WeddingLanguageGate).
  const lang = defaultLang;
  const inv = buildInvite(wedding, lang, "man");
  const t = inv.t;
  const grain = useTexture(() => grainUrl(0.06, "#ffffff"), []);
  const [view, setView] = useState<number | null>(null);
  const [menu, setMenu] = useState(false);
  const scrolled = useScrolledPast();
  const rsvpBox = useRef<HTMLDivElement>(null);
  const rsvp = useRsvp(inv.id, inv.lang, inv.kind, () => burstConfetti([GOLD, GOLD_DEEP, "#FFF3DC", IVORY], rsvpBox.current));
  const wishes = useWishes(inv.id, inv.lang, inv.kind);
  const [q, setQ] = useState(0);
  const initials = inv.names.map((nm) => nm.charAt(0).toUpperCase()).filter(Boolean);

  // wish slider: auto-advance
  const total = wishes.list.length;
  useEffect(() => {
    if (total < 2) return;
    const id = window.setInterval(() => setQ((v) => (v + 1) % total), 6000);
    return () => window.clearInterval(id);
  }, [total]);
  useEffect(() => setQ(0), [total]);

  const jump = (id: string) => {
    setMenu(false);
    window.setTimeout(() => goTo(id), 60);
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ background: BLACK, color: IVORY, fontFamily: SANS, fontVariantNumeric: "lining-nums" }}>
      <StaticCss css={FONTS} />
      {grain && <div aria-hidden className="pointer-events-none fixed inset-0 z-[1] opacity-50 mix-blend-overlay" style={{ backgroundImage: `url(${grain})` }} />}
      {inv.locked && <PaymentLock text={t.locked} font={DISPLAY} />}
      <FloatingMusic src={inv.song} color={GOLD} background="rgba(20,20,22,0.88)" />

      {/* menu button + full-screen index */}
      <button
        type="button"
        onClick={() => setMenu(true)}
        aria-label={t.menu}
        className="fixed top-4 z-[70] flex h-11 w-11 items-center justify-center rounded-full transition-all"
        style={{
          right: "max(16px, calc(50vw - 240px + 16px))",
          color: GOLD,
          border: `1px solid ${LINE}`,
          background: "rgba(12,12,13,0.75)",
          backdropFilter: "blur(10px)",
          opacity: scrolled ? 1 : 0,
          pointerEvents: scrolled ? "auto" : "none",
        }}
      >
        <span className="text-[16px] leading-none">☰</span>
      </button>
      {menu && (
        <div className="fixed inset-0 z-[80] flex justify-center" style={{ background: "rgba(8,8,9,0.97)" }} role="dialog" aria-modal="true" aria-label={t.menu}>
          <div className="flex w-full max-w-[480px] flex-col px-8 py-8">
            <div className="flex items-center justify-between">
              <Monogram initials={initials} size={22} />
              <button type="button" onClick={() => setMenu(false)} style={{ ...caps, color: GOLD }}>
                ✕ {t.close}
              </button>
            </div>
            <ol className="mt-12 flex-1 space-y-1 overflow-y-auto">
              {inv.sections.map((s) => (
                <li key={s.id}>
                  <button type="button" onClick={() => jump(s.id)} className="flex w-full items-center gap-5 py-3 text-left" style={{ borderBottom: `1px solid ${LINE}` }}>
                    <svg aria-hidden viewBox="0 0 24 24" width={12} height={12} fill={GOLD_DEEP}><path d={HEART} /></svg>
                    <span style={{ fontFamily: DISPLAY, fontSize: 27 }}>{s.label}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}

      {/* ─── HERO: full-colour photo, petals, monogram in a wreath ─── */}
      <header id={S.hero} className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden px-6 pt-8 pb-12">
        {inv.mainPhoto && (
          <img src={inv.mainPhoto} alt="" className="absolute inset-0 h-full w-full object-cover hero-kenburns" style={{ filter: "saturate(0.92) brightness(0.88)" }} />
        )}
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(12,12,13,0.6) 0%, rgba(12,12,13,0.05) 26%, rgba(12,12,13,0.1) 46%, rgba(12,12,13,0.82) 76%, #0C0C0D 100%)" }} />
        <CanvasFx kind="petals" colors={[IVORY, "#E9CFC0", GOLD]} density={0.45} />

        <div className="relative mx-auto hero-in">
          <Wreath size={104} onLoad delay={200}>
            <Monogram initials={initials} size={22} />
          </Wreath>
        </div>

        <div className="relative text-center">
          <h1 className="hero-in" style={{ fontFamily: DISPLAY, fontSize: fitFont(inv.names, "clamp(44px, 13vw, 64px)", EM.prata), lineHeight: 1.04, textShadow: "0 2px 24px rgba(0,0,0,0.45)", ["--d" as string]: "400ms" }}>
            {inv.names[0]}
            {inv.names[1] && (
              <>
                <span className="my-1 block" style={{ fontFamily: SCRIPT, fontSize: 58, lineHeight: 1, color: GOLD }}>&amp;</span>
                {inv.names[1]}
              </>
            )}
          </h1>
          {inv.date && (
            <div className="hero-in mt-7 flex items-center justify-center gap-4" style={{ ["--d" as string]: "650ms" }}>
              <span className="h-px w-10" style={{ background: GOLD }} />
              <span style={{ ...caps, fontSize: 12.5, letterSpacing: "0.4em", color: IVORY }}>{inv.dots}</span>
              <span className="h-px w-10" style={{ background: GOLD }} />
            </div>
          )}
        </div>
      </header>

      {/* ─── INVITATION ─── */}
      <Sec id={S.invite}>
        <div {...rv("fade")}>
          <Rings />
        </div>
        <div {...rv("blur")} className="mx-auto mt-8 max-w-[380px] text-center">
          {inv.invitation.split("\n").map((line, i) => (
            <p key={i} className={i ? "mt-4" : ""} style={{ fontSize: i ? 16 : 18, lineHeight: 1.8, fontWeight: 300, color: i ? MUTED : IVORY }}>
              {line}
            </p>
          ))}
          {inv.organizer && (
            <div className="mt-10">
              <p style={{ ...caps, color: GOLD_DEEP }}>{t.hosts}</p>
              <p className="mt-2" style={{ fontFamily: DISPLAY, fontSize: 24 }}>{inv.organizer}</p>
            </div>
          )}
        </div>
      </Sec>

      {divider}

      {/* ─── DATE: the day inside a laurel wreath ─── */}
      {inv.date && (
        <Sec id={S.date} style={{ background: `radial-gradient(ellipse at 50% 45%, rgba(217,195,160,0.1) 0%, transparent 60%)` }}>
          <Head label={t.date} title={t.save} />
          <div {...rv("zoom")} className="mx-auto w-fit">
            <Wreath size={272}>
              <span style={{ ...caps, fontSize: 10.5, color: GOLD }}>{inv.month}</span>
              <span className="my-1" style={{ fontFamily: DISPLAY, fontSize: 88, lineHeight: 1, color: IVORY }}>{inv.date.day}</span>
              <span style={{ ...caps, fontSize: 10.5, color: MUTED }}>{inv.date.year}</span>
            </Wreath>
          </div>
          <p {...rv("fade")} className="mt-6 text-center" style={{ ...caps, color: GOLD }}>
            {inv.weekday}
            {inv.date.time ? ` · ${t.startsAt} ${inv.date.time}` : ""}
          </p>
          <LiveCountdown date={inv.date?.date}>
            {(cd) => cd && cd.state !== "past" && (
            <div {...rv("rise", 100)} className="mx-auto mt-10 max-w-[360px] text-center tabular-nums">
              <p style={{ ...caps, color: MUTED }}>{cd.state === "today" ? t.today : t.countdown}</p>
              {cd.state === "before" && (
                <div className="mt-5 grid grid-cols-4">
                  {cd.parts.map((v, i) => (
                    <div key={i} style={{ borderLeft: i ? `1px solid ${LINE}` : undefined }}>
                      <p style={{ fontFamily: DISPLAY, fontSize: 34, color: IVORY }}>{i ? pad2(v) : v}</p>
                      <p className="mt-1" style={{ ...caps, fontSize: 9, color: GOLD_DEEP }}>{t.units[i]}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
            )}
          </LiveCountdown>
        </Sec>
      )}

      {/* ─── PROGRAM ─── */}
      {inv.has.program && (
        <Sec id={S.program}>
          <Head label={t.program} title={t.programFull} />
          <ul className="relative mx-auto max-w-[380px]">
            <span aria-hidden className="absolute top-6 bottom-6 w-px" style={{ left: 88, background: LINE }} />
            {inv.program.map((p, i) => (
              <li key={i} {...rv("rise", i * 80)} className="relative grid grid-cols-[78px_20px_1fr] items-center gap-x-0 py-4">
                <span className="pr-3 text-right" style={{ fontFamily: DISPLAY, fontSize: 23, color: GOLD }}>{p.time || "—"}</span>
                <span className="flex justify-center">
                  <svg aria-hidden viewBox="0 0 24 24" width={12} height={12} fill={GOLD} style={{ filter: "drop-shadow(0 0 6px rgba(217,195,160,0.6))" }}><path d={HEART} /></svg>
                </span>
                <span className="pl-3" style={{ fontSize: 16, fontWeight: 400 }}>{p.title}</span>
              </li>
            ))}
          </ul>
        </Sec>
      )}

      {divider}

      {/* ─── VENUE ─── */}
      {inv.has.venue && (
        <Sec id={S.venue}>
          <Head label={t.venue} title={inv.venueName ?? t.venueFull} />
          {inv.venuePhoto && (
            <img {...rv("zoom")} src={inv.venuePhoto} alt="" loading="lazy" className="mx-auto block aspect-[4/3] w-full max-w-[400px] rounded-[24px] object-cover" style={{ boxShadow: "0 30px 60px -30px rgba(0,0,0,0.9)" }} />
          )}
          {inv.venueAddress && (
            <p {...rv("fade")} className="mt-8 text-center" style={{ fontSize: 16, fontWeight: 300, color: MUTED }}>
              {inv.venueAddress}
            </p>
          )}
          {inv.location.mapsUrl && (
            <div className="mt-8 text-center">
              <GoldLink href={inv.location.mapsUrl} external>{t.route} →</GoldLink>
            </div>
          )}
        </Sec>
      )}

      {/* ─── COUPLE: arched portraits ─── */}
      {inv.has.couple && (
        <Sec id={S.couple}>
          <Head label={t.couple} title={inv.coupleLine} />
          {inv.couple.length > 0 && (
            <div className={`mx-auto grid max-w-[400px] gap-4 ${inv.couple.length === 2 ? "grid-cols-2" : "max-w-[220px] grid-cols-1"}`}>
              {inv.couple.map((p, i) => (
                <figure key={i} {...rv("rise", i * 120)} className={`text-center ${i ? "mt-12" : ""}`}>
                  {p.photo ? (
                    <img src={p.photo} alt={p.name} loading="lazy" className="block aspect-[3/4] w-full rounded-t-full rounded-b-[18px] object-cover" style={{ boxShadow: "0 24px 44px -26px rgba(0,0,0,0.9)" }} />
                  ) : (
                    <div className="aspect-[3/4] w-full rounded-t-full rounded-b-[18px]" style={{ background: PANEL }} />
                  )}
                  <figcaption className="mt-4">
                    <p style={{ fontFamily: DISPLAY, fontSize: fitFont(p.name, "22px", EM.prata, 64, 2) }}>{p.name}</p>
                    {p.link && (
                      <a href={p.link} target="_blank" rel="noopener noreferrer" style={{ ...caps, fontSize: 9.5, letterSpacing: "0.14em", color: GOLD }}>
                        {p.handle}
                      </a>
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
          {inv.poem && (
            <blockquote {...rv("blur")} className="mx-auto mt-14 max-w-[360px] text-center" style={{ fontFamily: DISPLAY, fontSize: 21, lineHeight: 1.6, color: IVORY }}>
              <svg aria-hidden viewBox="0 0 24 24" width={18} height={18} fill={GOLD} className="mx-auto mb-4 block"><path d={HEART} /></svg>
              {inv.poem.split("\n").map((l, i) => (
                <span key={i} className="block">{l}</span>
              ))}
            </blockquote>
          )}
        </Sec>
      )}

      {/* ─── GALLERY: a swipeable row ─── */}
      {inv.has.gallery && (
        <section id={S.gallery} className="relative py-16 scroll-mt-4">
          <div className="px-6">
            <Head label={t.gallery} title={t.galleryTitle} />
          </div>
          <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-4" style={{ scrollbarWidth: "none" }}>
            {inv.gallery.map((src, i) => (
              <button key={i} type="button" onClick={() => setView(i)} className="relative w-[78%] shrink-0 snap-center overflow-hidden rounded-[24px] text-left">
                <img src={src} alt="" loading="lazy" className="block aspect-[3/4] w-full object-cover" />
                <span className="absolute inset-x-0 bottom-0 h-20" style={{ background: "linear-gradient(180deg, transparent, rgba(12,12,13,0.65))" }} />
                <span className="absolute bottom-4 left-5" style={{ ...caps, fontSize: 10, color: IVORY }}>
                  {pad2(i + 1)} / {pad2(inv.gallery.length)}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* ─── INFO ─── */}
      {inv.has.info && (
        <Sec id={S.info}>
          <Head label={t.info} title={t.infoTitle} />
          <dl className="mx-auto max-w-[380px]">
            {inv.info.map((it, i) => (
              <div key={i} {...rv("rise", i * 80)} className="py-5 text-center" style={{ borderTop: i ? `1px solid ${LINE}` : undefined }}>
                <dt style={{ ...caps, color: GOLD }}>{it.title}</dt>
                <dd className="mt-2" style={{ fontSize: 16, fontWeight: 300, lineHeight: 1.7 }}>{it.text}</dd>
              </div>
            ))}
          </dl>
          {inv.tel && (
            <div className="mt-8 text-center">
              <GoldLink href={inv.tel}>{t.call} · {inv.phone}</GoldLink>
            </div>
          )}
        </Sec>
      )}

      {divider}

      {/* ─── RSVP ─── */}
      <Sec id={S.rsvp}>
        <Head label={t.rsvp} title={t.rsvpTitle} />
        <div ref={rsvpBox} {...rv("rise")} className="mx-auto max-w-[390px] rounded-[26px] px-6 py-8" style={{ background: PANEL, border: `1px solid ${LINE}`, boxShadow: "0 30px 60px -36px rgba(0,0,0,0.9)" }}>
          {rsvp.done ? (
            <div className="py-6 text-center">
              <Rings size={72} />
              <p className="mt-5" style={{ fontFamily: DISPLAY, fontSize: 40, color: GOLD }}>{rsvp.t.thanks}</p>
              <p className="mt-2" style={{ color: MUTED }}>{rsvp.t.received}</p>
              <button type="button" onClick={rsvp.again} className="mt-6" style={{ ...caps, fontSize: 10, color: GOLD, borderBottom: `1px solid ${GOLD}` }}>
                {rsvp.t.another}
              </button>
            </div>
          ) : (
            <>
              <p className="text-center" style={{ fontWeight: 300, color: MUTED }}>{t.rsvpHint}</p>
              <label className="mt-8 block">
                <span style={{ ...caps, fontSize: 10, color: GOLD }}>{rsvp.t.name}</span>
                <input
                  value={rsvp.name}
                  onChange={(e) => rsvp.setName(e.target.value)}
                  placeholder={rsvp.t.namePlaceholder}
                  className="mt-2 w-full bg-transparent py-3 outline-none placeholder:text-[rgba(243,238,230,0.3)]"
                  style={{ fontFamily: DISPLAY, fontSize: 22, color: IVORY, borderBottom: `1px solid ${GOLD}` }}
                />
              </label>
              <p className="mt-9" style={{ ...caps, fontSize: 10, color: GOLD }}>{rsvp.t.question}</p>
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
                      className="flex w-full items-center gap-4 rounded-2xl px-4 py-3.5 text-left transition-colors duration-300"
                      style={{ border: `1px solid ${on ? GOLD : LINE}`, background: on ? "rgba(217,195,160,0.1)" : "transparent" }}
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full" style={{ border: `1px solid ${GOLD}` }}>
                        <span className="h-2.5 w-2.5 rounded-full transition-transform duration-300" style={{ background: GOLD, transform: `scale(${on ? 1 : 0})` }} />
                      </span>
                      <span>
                        <span className="block" style={{ fontFamily: DISPLAY, fontSize: 19, color: on ? GOLD : IVORY }}>{o.label}</span>
                        {o.desc && <span className="block text-[12.5px]" style={{ color: MUTED }}>{o.desc}</span>}
                      </span>
                    </button>
                  );
                })}
              </div>
              {rsvp.error && <p className="mt-3 text-center text-[13px] text-red-400">{rsvp.error}</p>}
              <button
                type="button"
                onClick={rsvp.submit}
                disabled={!rsvp.canSubmit}
                className="mt-8 w-full rounded-full py-4 transition-all duration-300"
                style={{
                  ...caps,
                  fontSize: 12,
                  color: rsvp.canSubmit || rsvp.loading ? BLACK : MUTED,
                  background: rsvp.canSubmit || rsvp.loading ? GOLD_FILL : "rgba(217,195,160,0.14)",
                }}
              >
                {rsvp.loading ? rsvp.t.sending : rsvp.t.send}
              </button>
            </>
          )}
        </div>
      </Sec>

      {/* ─── WISHES: one at a time ─── */}
      <Sec id={S.wishes}>
        <Head label={t.wishes} title={t.wishesTitle} />
        <div {...rv("blur")} className="mx-auto max-w-[380px] text-center">
          {total === 0 ? (
            <p style={{ fontFamily: DISPLAY, fontSize: 22, color: MUTED }}>{wishes.t.empty}</p>
          ) : (
            <div>
              <svg aria-hidden viewBox="0 0 24 24" width={26} height={26} fill={GOLD} className="mx-auto mb-5 block heart-beat"><path d={HEART} /></svg>
              <div className="grid">
                {wishes.list.map((m, i) => (
                  <figure
                    key={m.id}
                    aria-hidden={i !== q}
                    className="[grid-area:1/1] transition-all duration-700"
                    style={{ opacity: i === q ? 1 : 0, transform: i === q ? "none" : "translateY(10px)" }}
                  >
                    <p className="whitespace-pre-line break-words" style={{ fontFamily: DISPLAY, fontSize: 21, lineHeight: 1.6 }}>{m.message}</p>
                    <figcaption className="mt-5" style={{ ...caps, fontSize: 10, color: GOLD }}>
                      — {m.sender_name} · {wishes.date(m.created_at)}
                    </figcaption>
                  </figure>
                ))}
              </div>
              {total > 1 && (
                <div className="mt-6 flex items-center justify-center gap-6" style={{ color: GOLD }}>
                  <button type="button" aria-label="←" onClick={() => setQ((q - 1 + total) % total)} className="px-2 text-xl">←</button>
                  <span style={{ ...caps, fontSize: 10 }}>{pad2(q + 1)} / {pad2(total)}</span>
                  <button type="button" aria-label="→" onClick={() => setQ((q + 1) % total)} className="px-2 text-xl">→</button>
                </div>
              )}
            </div>
          )}

          <div className="mt-12 text-left">
            <input
              value={wishes.name}
              onChange={(e) => wishes.setName(e.target.value)}
              placeholder={wishes.t.namePlaceholder}
              aria-label={wishes.t.name}
              className="w-full bg-transparent py-3 outline-none placeholder:text-[rgba(243,238,230,0.3)]"
              style={{ fontSize: 16, color: IVORY, borderBottom: `1px solid ${LINE}` }}
            />
            <textarea
              value={wishes.text}
              onChange={(e) => wishes.setText(e.target.value)}
              placeholder={wishes.t.messagePlaceholder}
              aria-label={wishes.t.message}
              rows={3}
              maxLength={WISH_MAX}
              className="mt-2 w-full resize-none bg-transparent py-3 outline-none placeholder:text-[rgba(243,238,230,0.3)]"
              style={{ fontSize: 16, color: IVORY, borderBottom: `1px solid ${LINE}` }}
            />
            <div className="mt-5 flex items-center justify-between">
              <span className="text-[12px]" style={{ color: wishes.error ? "#f87171" : GOLD }}>
                {wishes.error || (wishes.sent ? wishes.t.sent : `${wishes.text.length}/${WISH_MAX}`)}
              </span>
              <button type="button" onClick={wishes.submit} disabled={!wishes.canSubmit} className="rounded-full px-7 py-3 transition-opacity disabled:opacity-35" style={{ ...caps, fontSize: 11, color: GOLD, border: `1px solid ${GOLD}` }}>
                {wishes.loading ? wishes.t.sending : wishes.t.send}
              </button>
            </div>
          </div>
        </div>
      </Sec>

      {/* ─── FOOTER: closing words + heart + contact ─── */}
      <footer className="relative overflow-hidden px-8 pt-16 pb-24" style={{ background: PANEL, borderTop: `1px solid ${LINE}` }}>
        <CanvasFx kind="dust" colors={[GOLD]} density={0.5} />
        <div className="relative text-center">
          <div {...rv("zoom")} className="mx-auto w-fit">
            <Wreath size={132}>
              <Monogram initials={initials} size={28} />
            </Wreath>
          </div>
          <p className="mt-6" style={{ fontFamily: DISPLAY, fontSize: 30 }}>{t.footer}</p>
          <p className="mt-2" style={{ ...caps, color: MUTED }}>{inv.coupleLine}</p>
        </div>
        <FooterNote
          t={t}
          className="relative mt-12"
          theme={{ color: IVORY, muted: MUTED, accent: GOLD, line: LINE, font: SANS, display: DISPLAY, button: { background: GOLD_FILL, color: BLACK, borderRadius: 999 } }}
        />
      </footer>

      {view !== null && <Lightbox urls={inv.gallery} index={view} onClose={() => setView(null)} onIndex={setView} closeLabel={t.close} />}
    </div>
  );
}
