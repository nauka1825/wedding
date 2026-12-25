"use client";

/**
 * Сәукеле — қыз ұзату, regal but quiet. Warm cream and champagne paper with
 * a deep cherry ink and antique gold: a ram-horn (қошқар мүйіз) motif that
 * draws itself, faint gold dust, photos edge to edge with no frames. Cormorant
 * with Montserrat, Kazakh only. RSVP as cherry pills on a paper card, wishes
 * as a column of бата cards, and a warm dark footer.
 */
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Wedding } from "@/lib/supabase";
import FloatingMusic from "../FloatingMusic";
import Lightbox from "../Lightbox";
import { rv, RevealWords } from "../motion";
import { buildInvite, goTo, pad2, SECTION_IDS as S } from "../kit/data";
import { useRsvp, useWishes, WISH_MAX } from "../kit/guests";
import { LiveCountdown, StaticCss } from "../kit/static";
import { HeroPhoto, softBottom } from "../kit/hero";
import { FooterNote } from "../kit/footer";
import { EM, fitFont } from "../kit/fit";
import { burstConfetti, CanvasDivider, CanvasFx } from "../kit/canvas";
import { PaymentLock, useScrolledPast } from "../kit/nav";

const CREAM = "#F8F2EA";
const SAND = "#EFE4D4";
const PAPER = "#FFFBF6";
const CHERRY = "#5B1F2B";
const GOLD = "#B08A4E";
const GOLD_SOFT = "#D9C095";
const INK = "#3A2A2C";
const MUTED = "#7D6A68";
const LINE = "rgba(176,138,78,0.32)";
const OFF = "#CDBFB1"; // a button that cannot be pressed yet
const NIGHT = "#2A1D1F";
const NIGHT_TEXT = "#F3E9DC";

const SERIF = "'Cormorant', 'Cormorant Garamond', Georgia, serif";
const SANS = "'Montserrat', system-ui, sans-serif";
const FONTS =
  "@import url('https://fonts.googleapis.com/css2?family=Cormorant:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Montserrat:wght@300;400;500;600&display=swap');" +
  // the ram-horn motif draws itself: on load (-in) or when its block scrolls in
  "@keyframes sauk-draw { from { stroke-dashoffset: 1; } }" +
  ".sauk-draw, .sauk-draw-in { stroke-dasharray: 1; stroke-dashoffset: 0; }" +
  ".sauk-draw-in { animation: sauk-draw 2.2s cubic-bezier(0.45, 0, 0.2, 1) var(--dd, 0ms) both; }" +
  ".sauk-draw { transition: stroke-dashoffset 2s cubic-bezier(0.45, 0, 0.2, 1) var(--dd, 0ms); }" +
  "[data-reveal]:not([data-shown]) .sauk-draw { stroke-dashoffset: 1; }" +
  "@media (prefers-reduced-motion: reduce) { .sauk-draw, .sauk-draw-in { animation: none !important; transition: none !important; stroke-dashoffset: 0 !important; } }";

/** Cormorant's old-style figures dip below the line: use lining ones. */
const nums: CSSProperties = { fontVariantNumeric: "lining-nums tabular-nums" };
const caps: CSSProperties = { fontFamily: SANS, fontSize: 10.5, fontWeight: 500, letterSpacing: "0.3em", textTransform: "uppercase" };
/** Soft fade at both ends, so a full-width photo melts into the page. */
const meltEnds: CSSProperties = {
  WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 12%, #000 88%, transparent 100%)",
  maskImage: "linear-gradient(180deg, transparent 0%, #000 12%, #000 88%, transparent 100%)",
};
/** A cream → sand → cream band with no hard edges. */
const band = `linear-gradient(180deg, ${CREAM} 0%, ${SAND} 14%, ${SAND} 86%, ${CREAM} 100%)`;

/** Қошқар мүйіз: two horns curling out of a stem, over a thin rule. */
const HORNS = [
  "M40 28 L40 18",
  "M40 18 C40 10 34 5 26 5 C18 5 13 11 14 17 C15 22 21 24 24 20 C26.5 17 24 13.5 21 14.5",
  "M40 18 C40 10 46 5 54 5 C62 5 67 11 66 17 C65 22 59 24 56 20 C53.5 17 56 13.5 59 14.5",
  "M4 31 H34",
  "M46 31 H76",
];

function Horn({ width = 92, color = GOLD, onLoad = false, delay = 0 }: { width?: number; color?: string; onLoad?: boolean; delay?: number }) {
  return (
    <svg aria-hidden viewBox="0 0 80 36" width={width} height={(width * 36) / 80} className="mx-auto block overflow-visible">
      {HORNS.map((d, i) => (
        <path
          key={i}
          d={d}
          pathLength={1}
          className={onLoad ? "sauk-draw-in" : "sauk-draw"}
          fill="none"
          stroke={color}
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ ["--dd" as string]: `${delay + (i > 2 ? 500 : i * 150)}ms` } as CSSProperties}
        />
      ))}
      <path d="M40 27.5 L43.5 31 L40 34.5 L36.5 31 Z" fill={color} />
    </svg>
  );
}

function Diamond({ size = 7, color = GOLD }: { size?: number; color?: string }) {
  return <span aria-hidden className="inline-block rotate-45" style={{ width: size, height: size, background: color }} />;
}

function Head({ kicker, title }: { kicker?: string; title: string }) {
  return (
    <div className="mb-10 px-6 text-center">
      {kicker && (
        <p {...rv("fade")} className="flex items-center justify-center gap-3" style={{ ...caps, color: GOLD }}>
          <span className="h-px w-6" style={{ background: GOLD }} /> {kicker} <span className="h-px w-6" style={{ background: GOLD }} />
        </p>
      )}
      <RevealWords as="h2" text={title} style={{ fontFamily: SERIF, fontWeight: 600, fontSize: fitFont(title, "40px", EM.cormorant), lineHeight: 1.08, color: CHERRY, marginTop: kicker ? 14 : 0 }} />
      <div {...rv("fade", 150)} className="mt-5">
        <Horn width={64} />
      </div>
    </div>
  );
}

function CherryButton({ href, children, external }: { href: string; children: ReactNode; external?: boolean }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 transition-opacity active:opacity-80"
      style={{ ...caps, fontSize: 11, color: PAPER, background: CHERRY, boxShadow: "0 12px 26px -14px rgba(91,31,43,0.7)" }}
    >
      {children}
    </a>
  );
}

const field: CSSProperties = { fontFamily: SANS, fontSize: 16, color: INK, borderBottom: `1px solid ${LINE}` };

export default function Saukele({ wedding }: { wedding: Wedding; defaultLang?: "kk" | "mn" }) {
  const inv = buildInvite(wedding, "kk", "akhbosaga");
  const t = inv.t;
  const [view, setView] = useState<number | null>(null);
  const rsvpBox = useRef<HTMLDivElement>(null);
  const rsvp = useRsvp(inv.id, inv.lang, inv.kind, () => burstConfetti([GOLD, GOLD_SOFT, CHERRY, PAPER], rsvpBox.current));
  const wishes = useWishes(inv.id, inv.lang, inv.kind);
  const [showAll, setShowAll] = useState(false);
  const scrolled = useScrolledPast();
  const [menu, setMenu] = useState(false);
  const ornament = <CanvasDivider kind="ornament" colors={[GOLD, GOLD_SOFT]} height={72} />;
  const heroName = inv.kind === "uzatu" ? inv.names[0] : inv.coupleLine;
  const n = inv.gallery.length;
  const wide = (i: number) => i % 3 === 0 || (i % 3 === 1 && i === n - 1);
  const jump = (id: string) => {
    setMenu(false);
    goTo(id);
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ background: CREAM, color: INK, fontFamily: SANS }}>
      <StaticCss css={FONTS} />
      {inv.locked && <PaymentLock text={t.locked} font={SERIF} />}
      <FloatingMusic src={inv.song} color={PAPER} background={CHERRY} />

      {/* ─── Menu button + sheet (after the hero) ─── */}
      <button
        type="button"
        onClick={() => setMenu(true)}
        aria-label={t.menu}
        className="fixed top-4 z-40 flex h-11 w-11 items-center justify-center rounded-full transition-all duration-500"
        style={{
          right: "max(16px, calc(50vw - 240px + 16px))",
          background: "rgba(255,251,246,0.86)",
          border: `1px solid ${LINE}`,
          color: CHERRY,
          backdropFilter: "blur(8px)",
          boxShadow: "0 8px 22px -12px rgba(58,42,44,0.5)",
          opacity: scrolled ? 1 : 0,
          pointerEvents: scrolled ? "auto" : "none",
          transform: `scale(${scrolled ? 1 : 0.6})`,
        }}
      >
        <span className="text-[15px]">☰</span>
      </button>
      {menu && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-8" style={{ background: "rgba(248,242,234,0.96)", backdropFilter: "blur(8px)" }} onClick={() => setMenu(false)}>
          <nav aria-label={t.menu} className="w-full max-w-[340px] text-center hero-in" onClick={(e) => e.stopPropagation()}>
            <Horn width={72} onLoad />
            <div className="mt-6 space-y-1">
              {inv.sections.map((s) => (
                <button key={s.id} type="button" onClick={() => jump(s.id)} className="block w-full py-2" style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 27, color: CHERRY }}>
                  {s.label}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setMenu(false)} className="mt-7" style={{ ...caps, color: GOLD }}>✕ {t.close}</button>
          </nav>
        </div>
      )}

      <div className="relative z-[1]">
        {/* ─── HERO: big photo melting into cream ─── */}
        <header id={S.hero} className="relative overflow-hidden pb-12 text-center">
          <CanvasFx kind="dust" colors={[GOLD, GOLD_SOFT, "#E8D3A8"]} density={0.7} style={softBottom} />
          <HeroPhoto src={inv.mainPhoto} fallback={SAND} fade fadeHeight={34} />
          <div className="relative -mt-10 px-6">
            <div className="hero-in" style={{ ["--d" as string]: "150ms" }}>
              <Horn width={96} onLoad delay={300} />
            </div>
            <h1 className="relative mt-5 hero-in" style={{ fontFamily: SERIF, fontWeight: 600, fontSize: fitFont(heroName, "clamp(46px, 14vw, 64px)", EM.cormorant), lineHeight: 1, color: CHERRY, ["--d" as string]: "300ms" }}>
              {heroName}
            </h1>
            {inv.date && (
              <div className="relative mt-6 flex items-center justify-center gap-4 hero-in" style={{ ["--d" as string]: "500ms" }}>
                <span className="h-px w-10" style={{ background: GOLD }} />
                <span style={{ ...caps, fontSize: 12, color: INK }}>{inv.dots}</span>
                <span className="h-px w-10" style={{ background: GOLD }} />
              </div>
            )}
          </div>
        </header>

        {/* ─── INVITATION ─── */}
        <section id={S.invite} className={`relative pt-12 scroll-mt-4 ${inv.extraPhoto ? "pb-2" : "pb-14"}`}>
          <Head title="Құрметті қонақтар!" />
          <div {...rv("blur")} className="mx-auto max-w-[400px] px-7 text-center">
            {inv.invitation.split("\n").map((line, i) => (
              <p key={i} className={i ? "mt-3" : ""} style={{ fontSize: 16, lineHeight: 1.85, fontWeight: 400, color: i ? MUTED : INK }}>
                {line}
              </p>
            ))}
            {inv.organizer && (
              <div className="mt-9">
                <p style={{ ...caps, fontSize: 10, color: GOLD }}>{t.hosts}</p>
                <p className="mt-2" style={{ fontFamily: SERIF, fontSize: fitFont(inv.organizer, "30px", EM.cormorant, 56), fontWeight: 600, color: CHERRY }}>{inv.organizer}</p>
              </div>
            )}
          </div>
          {inv.extraPhoto && (
            <img {...rv("fade")} src={inv.extraPhoto} alt="" loading="lazy" className="mt-12 block aspect-[4/5] w-full object-cover" style={meltEnds} />
          )}
        </section>

        {/* ─── DATE ─── */}
        {inv.date && (
          <section id={S.date} className="relative py-16 scroll-mt-4" style={{ background: band }}>
            <Head kicker={t.date} title={t.save} />
            <div {...rv("zoom")} className="mx-auto grid max-w-[360px] grid-cols-[1fr_auto_1fr] items-center px-6">
              <span className="py-3 text-center" style={{ ...caps, fontSize: 10, color: MUTED, borderTop: `1px solid ${LINE}`, borderBottom: `1px solid ${LINE}` }}>{inv.weekday}</span>
              <div className="flex flex-col items-center px-5">
                <span style={{ ...caps, fontSize: 10, color: GOLD }}>{inv.month}</span>
                <span className="my-1" style={{ ...nums, fontFamily: SERIF, fontWeight: 600, fontSize: 88, lineHeight: 1, color: CHERRY }}>{inv.date.day}</span>
                <span style={{ ...caps, fontSize: 10, color: GOLD }}>{inv.date.year}</span>
              </div>
              <span className="py-3 text-center tabular-nums" style={{ ...caps, fontSize: 10, color: MUTED, borderTop: `1px solid ${LINE}`, borderBottom: `1px solid ${LINE}` }}>{inv.date.time ?? "—"}</span>
            </div>
            <LiveCountdown date={inv.date?.date}>
              {(cd) => cd && cd.state !== "past" && (
                <div {...rv("rise", 100)} className="mt-12 px-6 text-center tabular-nums">
                  <p style={{ ...caps, fontSize: 10, color: MUTED }}>{cd.state === "today" ? t.today : t.countdown}</p>
                  {cd.state === "before" && (
                    <div className="mx-auto mt-5 grid max-w-[340px] grid-cols-4">
                      {cd.parts.map((v, i) => (
                        <div key={i} className="flex flex-col items-center gap-1 py-1" style={i ? { borderLeft: `1px solid ${LINE}` } : undefined}>
                          <span style={{ ...nums, fontFamily: SERIF, fontWeight: 600, fontSize: 40, lineHeight: 1, color: CHERRY }}>{i ? pad2(v) : v}</span>
                          <span style={{ ...caps, fontSize: 9, letterSpacing: "0.18em", color: MUTED }}>{t.unitsShort[i]}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </LiveCountdown>
          </section>
        )}

        {/* ─── PROGRAM: a thin gold timeline ─── */}
        {inv.has.program && (
          <section id={S.program} className="relative py-14 scroll-mt-4">
            <Head kicker={t.program} title={t.programFull} />
            <div className="relative mx-auto max-w-[380px] px-6">
              <span aria-hidden className="absolute top-3 bottom-3 w-px" style={{ left: "calc(24px + 92px)", background: LINE }} />
              {inv.program.map((p, i) => (
                <div key={i} {...rv("rise", i * 80)} className="relative grid grid-cols-[80px_24px_1fr] items-center py-4">
                  <span className="text-right" style={{ ...nums, fontFamily: SERIF, fontWeight: 600, fontSize: 25, color: CHERRY }}>{p.time || "—"}</span>
                  <span className="flex justify-center"><Diamond size={7} /></span>
                  <span className="pl-1 text-[15.5px] leading-snug" style={{ color: INK }}>{p.title}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {ornament}

        {/* ─── VENUE ─── */}
        {inv.has.venue && (
          <section id={S.venue} className="relative py-14 scroll-mt-4">
            <Head kicker={t.venue} title={inv.venueName ?? t.venueFull} />
            {inv.venuePhoto && <img {...rv("fade")} src={inv.venuePhoto} alt="" loading="lazy" className="block aspect-[4/3] w-full object-cover" style={meltEnds} />}
            {inv.venueAddress && <p {...rv("fade")} className="mt-6 px-8 text-center text-[15.5px] leading-relaxed" style={{ color: MUTED }}>{inv.venueAddress}</p>}
            {inv.location.mapsUrl && (
              <div className="mt-8 text-center">
                <CherryButton href={inv.location.mapsUrl} external>{t.route} →</CherryButton>
              </div>
            )}
          </section>
        )}

        {/* ─── GALLERY: edge to edge, no frames ─── */}
        {inv.has.gallery && (
          <section id={S.gallery} className="relative py-14 scroll-mt-4">
            <Head kicker={t.gallery} title={t.galleryTitle} />
            <div className="grid grid-cols-2 gap-1">
              {inv.gallery.map((src, i) => (
                <button key={i} type="button" onClick={() => setView(i)} {...rv("zoom", (i % 3) * 90)} className={`block overflow-hidden ${wide(i) ? "col-span-2" : ""}`}>
                  <img src={src} alt="" loading="lazy" className={`block w-full object-cover transition-transform duration-700 active:scale-[1.03] ${wide(i) ? "aspect-[4/3]" : "aspect-[3/4]"}`} />
                </button>
              ))}
            </div>
          </section>
        )}

        {/* ─── INFO ─── */}
        {inv.has.info && (
          <section id={S.info} className="relative py-14 scroll-mt-4">
            <Head kicker={t.info} title={t.infoTitle} />
            <div className="mx-auto max-w-[400px] px-7">
              {inv.info.map((it, i) => (
                <div key={i} {...rv("rise", i * 80)} className="py-5 text-center" style={i ? { borderTop: `1px solid ${LINE}` } : undefined}>
                  <p style={{ ...caps, fontSize: 10, color: GOLD }}>{it.title}</p>
                  <p className="mt-2 text-[15.5px] leading-relaxed" style={{ color: INK }}>{it.text}</p>
                </div>
              ))}
            </div>
            {inv.tel && (
              <div className="mt-8 text-center">
                <CherryButton href={inv.tel}>☎ {inv.phone}</CherryButton>
              </div>
            )}
          </section>
        )}

        {/* ─── RSVP: paper card, cherry pills ─── */}
        <section id={S.rsvp} className="relative py-16 scroll-mt-4" style={{ background: band }}>
          <Head kicker={t.rsvp} title={t.rsvpTitle} />
          <div ref={rsvpBox} {...rv("rise")} className="px-5">
            <div className="mx-auto max-w-[400px] rounded-[26px] px-6 py-8" style={{ background: PAPER, boxShadow: "0 24px 50px -30px rgba(58,42,44,0.45)" }}>
              {rsvp.done ? (
                <div className="py-4 text-center">
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full text-xl" style={{ background: CHERRY, color: PAPER }}>✓</span>
                  <p className="mt-5" style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 42, lineHeight: 1.1, color: CHERRY }}>{rsvp.t.thanks}</p>
                  <p className="mt-1" style={{ color: MUTED }}>{rsvp.t.received}</p>
                  <button type="button" onClick={rsvp.again} className="mt-5" style={{ ...caps, fontSize: 10, color: GOLD }}>{rsvp.t.another}</button>
                </div>
              ) : (
                <>
                  <p className="text-center text-[14.5px] leading-relaxed" style={{ color: MUTED }}>{t.rsvpHint}</p>
                  <label className="mt-7 block" style={{ ...caps, fontSize: 10, color: GOLD }}>
                    {rsvp.t.name}
                    <input
                      value={rsvp.name}
                      onChange={(e) => rsvp.setName(e.target.value)}
                      placeholder={rsvp.t.namePlaceholder}
                      className="mt-2 block w-full bg-transparent px-1 py-2.5 outline-none placeholder:text-[rgba(125,106,104,0.55)]"
                      style={{ fontFamily: SERIF, fontSize: 23, fontWeight: 500, letterSpacing: 0, textTransform: "none", color: INK, borderBottom: `1px solid ${GOLD}` }}
                    />
                  </label>
                  <p className="mt-8 text-center" style={{ ...caps, fontSize: 10, color: GOLD }}>{rsvp.t.question}</p>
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
                          className="flex min-h-[54px] items-center justify-center rounded-2xl px-1.5 py-2.5 text-center transition-all duration-300"
                          style={{ background: on ? CHERRY : "transparent", border: `1px solid ${on ? CHERRY : LINE}`, color: on ? PAPER : INK, boxShadow: on ? "0 10px 20px -12px rgba(91,31,43,0.8)" : undefined }}
                        >
                          <span className="block text-[13px] font-medium leading-tight">{o.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  {rsvp.status && <p className="mt-3 text-center text-[15px] italic" style={{ fontFamily: SERIF, color: CHERRY }}>{rsvp.t.options.find((o) => o.value === rsvp.status)?.desc}</p>}
                  {rsvp.error && <p className="mt-3 text-center text-[13px] text-red-700">{rsvp.error}</p>}
                  <button
                    type="button"
                    onClick={rsvp.submit}
                    disabled={!rsvp.canSubmit}
                    className="mt-8 w-full rounded-full py-4 transition-colors duration-300"
                    style={{ ...caps, fontSize: 11.5, color: PAPER, background: rsvp.canSubmit || rsvp.loading ? CHERRY : OFF }}
                  >
                    {rsvp.loading ? rsvp.t.sending : rsvp.t.send}
                  </button>
                </>
              )}
            </div>
          </div>
        </section>

        {/* ─── WISHES: бата cards ─── */}
        <section id={S.wishes} className="relative py-14 scroll-mt-4">
          <Head kicker="Бата-тілек" title={t.wishesTitle} />
          <div className="mx-auto max-w-[400px] space-y-3 px-5">
            {wishes.list.length === 0 && (
              <p {...rv("fade")} className="rounded-[22px] px-6 py-7 text-center italic" style={{ fontFamily: SERIF, fontSize: 20, color: MUTED, border: `1px dashed ${LINE}` }}>
                {wishes.t.empty}
              </p>
            )}
            {(showAll ? wishes.list : wishes.list.slice(0, 4)).map((m, i) => (
              <figure key={m.id} {...rv("rise", Math.min(i, 3) * 70)} className="relative rounded-[22px] px-6 pt-7 pb-5" style={{ background: PAPER, boxShadow: "0 14px 30px -24px rgba(58,42,44,0.5)" }}>
                <span aria-hidden className="absolute left-5 top-1" style={{ fontFamily: SERIF, fontSize: 54, lineHeight: 1, color: GOLD_SOFT }}>“</span>
                <p className="relative whitespace-pre-line break-words italic" style={{ fontFamily: SERIF, fontSize: 19, fontWeight: 500, lineHeight: 1.5, color: INK }}>{m.message}</p>
                <figcaption className="mt-3 flex items-center justify-between text-[12.5px]">
                  <span className="font-semibold" style={{ color: CHERRY }}>— {m.sender_name}</span>
                  <span style={{ color: MUTED }}>{wishes.date(m.created_at)}</span>
                </figcaption>
              </figure>
            ))}
            {wishes.list.length > 4 && (
              <button type="button" onClick={() => setShowAll((v) => !v)} className="block w-full pt-2 text-center text-[13px] font-semibold underline underline-offset-4" style={{ color: CHERRY }}>
                {showAll ? wishes.t.less : wishes.t.more(wishes.list.length - 4)}
              </button>
            )}
          </div>

          <div {...rv("rise")} className="mx-auto mt-10 max-w-[400px] px-6">
            <input
              value={wishes.name}
              onChange={(e) => wishes.setName(e.target.value)}
              placeholder={wishes.t.namePlaceholder}
              aria-label={wishes.t.name}
              className="w-full bg-transparent px-1 py-3 outline-none placeholder:text-[rgba(125,106,104,0.6)]"
              style={field}
            />
            <textarea
              value={wishes.text}
              onChange={(e) => wishes.setText(e.target.value)}
              placeholder={wishes.t.messagePlaceholder}
              aria-label={wishes.t.message}
              rows={3}
              maxLength={WISH_MAX}
              className="mt-2 w-full resize-none bg-transparent px-1 py-3 outline-none placeholder:text-[rgba(125,106,104,0.6)]"
              style={field}
            />
            <div className="mt-4 flex items-center justify-between">
              <span className="text-[12px]" style={{ color: wishes.error ? "#B4232F" : GOLD }}>
                {wishes.error || (wishes.sent ? wishes.t.sent : `${wishes.text.length}/${WISH_MAX}`)}
              </span>
              <button type="button" onClick={wishes.submit} disabled={!wishes.canSubmit} className="rounded-full px-7 py-3 transition-colors duration-300" style={{ ...caps, fontSize: 11, color: PAPER, background: wishes.canSubmit || wishes.loading ? CHERRY : OFF }}>
                {wishes.loading ? wishes.t.sending : wishes.t.send}
              </button>
            </div>
          </div>
        </section>

        {/* ─── FOOTER: warm dark close ─── */}
        <footer className="relative overflow-hidden px-6 pt-14 pb-28 text-center" style={{ background: NIGHT, color: NIGHT_TEXT }}>
          <CanvasFx kind="dust" colors={[GOLD, GOLD_SOFT, "#F1DDB5"]} density={0.6} />
          <div className="relative">
            <div {...rv("fade")}>
              <Horn width={104} color={GOLD_SOFT} />
            </div>
            <p className="mt-6" style={{ ...caps, color: GOLD_SOFT }}>{t.withLove}</p>
            <p className="mt-3" style={{ fontFamily: SERIF, fontWeight: 600, fontSize: fitFont(inv.organizer ?? t.footer, "36px", EM.cormorant), lineHeight: 1.12, color: NIGHT_TEXT }}>{inv.organizer ?? t.footer}</p>
            <p className="mt-2 italic" style={{ fontFamily: SERIF, fontSize: 20, color: "rgba(243,233,220,0.7)" }}>{t.footer}</p>
            <FooterNote
              t={t}
              className="mx-auto mt-10 max-w-[340px]"
              theme={{
                color: NIGHT_TEXT,
                muted: "rgba(243,233,220,0.62)",
                accent: GOLD_SOFT,
                line: "rgba(217,192,149,0.3)",
                font: SANS,
                display: SERIF,
                displayStyle: { fontWeight: 600, fontSize: 30, color: GOLD_SOFT },
                button: { background: GOLD_SOFT, color: NIGHT, borderRadius: 999 },
              }}
            />
          </div>
        </footer>
      </div>

      {view !== null && <Lightbox urls={inv.gallery} index={view} onClose={() => setView(null)} onIndex={setView} closeLabel={t.close} />}
    </div>
  );
}
