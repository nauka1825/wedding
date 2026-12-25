"use client";

/**
 * Amour — golden-hour romance. Warm ivory, peach and dusty rose with plum
 * ink and a touch of champagne gold. Its signature is a heart drawn in one
 * continuous line that sketches itself as it scrolls into view; two rings
 * are drawn the same way. Big opening photo with a soft light leak, an
 * editorial date, a swipeable gallery, RSVP answers with hearts that fill
 * when chosen and wishes as love notes. Noto Serif Display italic over Inter.
 */
import { useRef, useState, type CSSProperties } from "react";
import type { Wedding } from "@/lib/supabase";
import FloatingMusic from "../FloatingMusic";
import Lightbox from "../Lightbox";
import { rv, RevealWords } from "../motion";
import { buildInvite, pad2, SECTION_IDS as S, type Lang } from "../kit/data";
import { useRsvp, useWishes, WISH_MAX } from "../kit/guests";
import { LiveCountdown, StaticCss } from "../kit/static";
import { FooterNote } from "../kit/footer";
import { EM, fitFont } from "../kit/fit";
import { HeroPhoto, softBottom } from "../kit/hero";
import { burstConfetti, CanvasFx } from "../kit/canvas";
import { PaymentLock } from "../kit/nav";

const BG = "#FBF3EE";
const PEACH = "#F4C7B0";
const APRICOT = "#E9967D";
const MAUVE = "#B9788F";
const PLUM = "#4A2B3A";
const GOLD = "#C89B6A";
const MUTED = "#8C6F78";
const CREAM = "#FFF6F0";
const LINE = "rgba(74,43,58,0.14)";

const DISPLAY = "'Noto Serif Display', 'Cormorant Garamond', Georgia, serif";
const SANS = "'Inter', system-ui, sans-serif";
const AMP = "'Great Vibes', cursive"; // only for the Latin "&"
const FONTS =
  "@import url('https://fonts.googleapis.com/css2?family=Noto+Serif+Display:ital,wght@0,300;0,400;1,300;1,400&family=Inter:wght@300;400;500;600&family=Great+Vibes&display=swap');" +
  // line drawings: on page load (-in) or when the nearest data-reveal block scrolls in
  "@keyframes amour-draw { from { stroke-dashoffset: 1; } }" +
  ".amour-draw, .amour-draw-in { stroke-dasharray: 1; stroke-dashoffset: 0; }" +
  ".amour-draw-in { animation: amour-draw 2.6s cubic-bezier(0.45, 0, 0.2, 1) var(--dd, 0ms) both; }" +
  ".amour-draw { transition: stroke-dashoffset 2.4s cubic-bezier(0.45, 0, 0.2, 1) var(--dd, 0ms); }" +
  "[data-reveal]:not([data-shown]) .amour-draw { stroke-dashoffset: 1; }" +
  ".amour-heart { transform-box: fill-box; transform-origin: center; transition: fill 0.35s ease, stroke 0.35s ease, scale 0.45s cubic-bezier(0.3, 1.5, 0.5, 1); }" +
  ".amour-snap { scroll-snap-type: x mandatory; scrollbar-width: none; -webkit-overflow-scrolling: touch; }" +
  ".amour-snap::-webkit-scrollbar { display: none; }" +
  "@media (prefers-reduced-motion: reduce) { .amour-draw, .amour-draw-in { animation: none !important; transition: none !important; stroke-dashoffset: 0 !important; } }";

const cap: CSSProperties = { fontFamily: SANS, fontSize: 11, fontWeight: 500, letterSpacing: "0.3em", textTransform: "uppercase" };
const serif: CSSProperties = { fontFamily: DISPLAY, fontStyle: "italic", fontWeight: 300 };

/* ─── Line art ─────────────────────────────────────────────────────────── */

/** A heart with a line running in from the left and out to the right. */
const HEART_LINE = "M0 100 C80 100 140 104 200 108 C160 80 130 60 140 38 C150 18 185 20 200 42 C215 20 250 18 260 38 C270 60 240 80 200 108 C260 104 320 100 400 100";
/** The same heart on its own (viewBox "28 12 144 104" around it). */
const HEART = "M100 108 C60 80 30 60 40 38 C50 18 85 20 100 42 C115 20 150 18 160 38 C170 60 140 80 100 108 Z";

function HeartLine({ color = MAUVE }: { color?: string }) {
  return (
    <div {...rv("fade")} className="px-8 py-3">
      <svg viewBox="0 -4 400 124" className="mx-auto block w-full max-w-[320px]" aria-hidden>
        <path d={HEART_LINE} pathLength={1} className="amour-draw" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

function Rings() {
  return (
    <div {...rv("zoom")} className="py-2">
      <svg viewBox="0 0 120 64" className="mx-auto block w-28" aria-hidden>
        <circle cx={46} cy={32} r={24} pathLength={1} className="amour-draw" fill="none" stroke={GOLD} strokeWidth={2} transform="rotate(-90 46 32)" />
        <circle cx={74} cy={32} r={24} pathLength={1} className="amour-draw" fill="none" stroke={MAUVE} strokeWidth={2} transform="rotate(90 74 32)" style={{ ["--dd" as string]: "500ms" } as CSSProperties} />
      </svg>
    </div>
  );
}

function Head({ label, title }: { label: string; title: string }) {
  return (
    <div className="mb-10 text-center">
      <p {...rv("fade")} style={{ ...cap, color: MAUVE }}>{label}</p>
      <RevealWords as="h2" text={title} className="mt-3 block" style={{ ...serif, fontSize: fitFont(title, "40px", EM.notoSerifDisplayItalic), lineHeight: 1.1, color: PLUM }} />
    </div>
  );
}

export default function Amour({ wedding, defaultLang = "kk" }: { wedding: Wedding; defaultLang?: Lang }) {
  // The language is chosen on the opening screen (WeddingLanguageGate).
  const lang = defaultLang;
  const inv = buildInvite(wedding, lang, "man");
  const t = inv.t;
  const [view, setView] = useState<number | null>(null);
  const rsvpBox = useRef<HTMLDivElement>(null);
  const rsvp = useRsvp(inv.id, inv.lang, inv.kind, () => burstConfetti([APRICOT, PEACH, GOLD, MAUVE], rsvpBox.current));
  const wishes = useWishes(inv.id, inv.lang, inv.kind);
  const [showAll, setShowAll] = useState(false);
  const field: CSSProperties = { background: "#fff", border: `1px solid ${LINE}`, color: PLUM };

  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ background: BG, color: PLUM, fontFamily: SANS }}>
      <StaticCss css={FONTS} />
      {inv.locked && <PaymentLock text={t.locked} font={DISPLAY} />}
      <FloatingMusic src={inv.song} color={CREAM} background={PLUM} />

      {/* ─── HERO: big photo in golden light, names with a drawn heart ─── */}
      <header id={S.hero} className="relative overflow-hidden pb-12 text-center">
        <CanvasFx kind="bokeh" colors={["#FFE2C6", PEACH, "#E8B4C0"]} density={0.6} style={softBottom} />
        <HeroPhoto src={inv.mainPhoto} fallback={PEACH} fade fadeHeight={34}>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{ background: "radial-gradient(90% 60% at 88% 0%, rgba(255,196,140,0.42) 0%, rgba(255,196,140,0) 70%)", mixBlendMode: "screen" }}
          />
        </HeroPhoto>
        <div className="relative -mt-4 px-6">
          <h1 className="hero-in" style={{ ...serif, fontSize: fitFont(inv.names, "clamp(48px, 14vw, 66px)", EM.notoSerifDisplayItalic), lineHeight: 1, ["--d" as string]: "250ms" }}>
            {inv.names[0]}
            {inv.names[1] && (
              <>
                <svg viewBox="28 12 144 104" className="mx-auto my-3 block h-9 w-12" aria-hidden>
                  <path d={HEART} pathLength={1} className="amour-draw-in" fill="none" stroke={APRICOT} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" style={{ ["--dd" as string]: "900ms" } as CSSProperties} />
                </svg>
                {inv.names[1]}
              </>
            )}
          </h1>
          {inv.date && (
            <p className="mt-7 hero-in" style={{ ...cap, letterSpacing: "0.24em", color: MUTED, ["--d" as string]: "450ms" }}>
              {inv.dateLong}
              {inv.date.time ? ` · ${inv.date.time}` : ""}
            </p>
          )}
        </div>
      </header>

      {/* ─── INVITATION ─── */}
      <section id={S.invite} className="px-7 pt-2 pb-8 text-center">
        <div {...rv("rise")} className="mx-auto max-w-[380px]">
          {inv.invitation.split("\n").map((line, i) => (
            <p key={i} className={i ? "mt-4" : ""} style={i ? { fontSize: 16.5, lineHeight: 1.75, color: MUTED, fontWeight: 300 } : { ...serif, fontSize: 27, lineHeight: 1.3 }}>
              {line}
            </p>
          ))}
        </div>
        {inv.organizer && (
          <div {...rv("rise")} className="mx-auto mt-9 w-fit">
            <p style={{ ...cap, fontSize: 10, color: MUTED }}>{t.hosts}</p>
            <p className="mt-2" style={{ ...serif, fontSize: 26, color: MAUVE }}>{inv.organizer}</p>
          </div>
        )}
      </section>

      <HeartLine />

      {/* ─── DATE: editorial ─── */}
      {inv.date && (
        <section id={S.date} className="px-6 py-14 text-center">
          <Head label={t.date} title={t.save} />
          <div {...rv("zoom")} className="mx-auto flex max-w-[360px] items-center">
            <div className="flex-1 py-3" style={{ borderTop: `1px solid ${LINE}`, borderBottom: `1px solid ${LINE}` }}>
              <p className="capitalize" style={{ ...serif, fontSize: 19 }}>{inv.weekday}</p>
            </div>
            <span className="px-4" style={{ fontFamily: DISPLAY, fontWeight: 300, fontSize: 104, lineHeight: 0.9, color: PLUM }}>{pad2(inv.date.day)}</span>
            <div className="flex-1 py-3" style={{ borderTop: `1px solid ${LINE}`, borderBottom: `1px solid ${LINE}` }}>
              <p style={{ ...serif, fontSize: 19 }}>{inv.month}</p>
            </div>
          </div>
          <p {...rv("rise")} className="mt-5" style={{ ...cap, color: MUTED }}>
            {inv.date.year}
            {inv.date.time ? ` · ${t.startsAt} ${inv.date.time}` : ""}
          </p>
          <LiveCountdown date={inv.date?.date}>
            {(cd) =>
              cd && cd.state !== "past" && (
                <div {...rv("rise", 100)} className="mx-auto mt-12 max-w-[360px] tabular-nums">
                  <p style={{ ...cap, fontSize: 10.5, color: MAUVE }}>{cd.state === "today" ? t.today : t.countdown}</p>
                  {cd.state === "before" && (
                    <div className="mt-5 grid grid-cols-4">
                      {cd.parts.map((v, i) => (
                        <div key={i} className="py-1" style={{ borderLeft: i ? `1px solid ${LINE}` : undefined }}>
                          <p style={{ fontFamily: DISPLAY, fontWeight: 300, fontSize: 36, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{i ? pad2(v) : v}</p>
                          <p className="mt-2" style={{ ...cap, fontSize: 9, letterSpacing: "0.18em", color: MUTED }}>{t.unitsShort[i]}</p>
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

      {/* ─── PROGRAM ─── */}
      {inv.has.program && (
        <section id={S.program} className="px-6 py-16" style={{ background: `linear-gradient(180deg, ${BG} 0%, #F8E4DA 45%, ${BG} 100%)` }}>
          <Head label={t.program} title={t.programFull} />
          <ol className="mx-auto max-w-[370px]">
            {inv.program.map((p, i) => (
              <li key={i} {...rv("rise", i * 80)} className="grid grid-cols-[86px_1fr] items-baseline gap-3 py-4" style={{ borderTop: i ? `1px solid ${LINE}` : undefined }}>
                <span style={{ ...serif, fontSize: 26, lineHeight: 1, color: MAUVE }}>{p.time || "—"}</span>
                <span className="text-[16.5px] leading-snug">{p.title}</span>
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
            <div {...rv("zoom")} className="relative mx-auto max-w-[360px] overflow-hidden rounded-[28px]">
              <img src={inv.venuePhoto} alt="" loading="lazy" className="block aspect-[4/5] w-full object-cover" />
              <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(90% 60% at 85% 0%, rgba(255,196,140,0.4) 0%, rgba(255,196,140,0) 70%)", mixBlendMode: "screen" }} />
            </div>
          )}
          {inv.venueAddress && (
            <p {...rv("rise")} className="mx-auto mt-7 max-w-[340px] text-[16.5px] leading-relaxed" style={{ fontWeight: 300 }}>
              {inv.venueAddress}
            </p>
          )}
          {inv.location.mapsUrl && (
            <a {...rv("rise")} href={inv.location.mapsUrl} target="_blank" rel="noopener noreferrer" className="mx-auto mt-6 flex w-fit items-center gap-2 rounded-full px-6 py-3 text-[14px] font-medium" style={{ border: `1px solid ${PLUM}` }}>
              {t.route} →
            </a>
          )}
        </section>
      )}

      <HeartLine />

      {/* ─── COUPLE: two portraits and two drawn rings ─── */}
      {inv.has.couple && (
        <section id={S.couple} className="px-6 py-14 text-center">
          <Head label={t.couple} title={inv.coupleLine} />
          {inv.couple.length > 0 && (
            <div className="mx-auto flex max-w-[380px] justify-center gap-4">
              {inv.couple.map((p, i) => (
                <figure key={i} {...rv("rise", i * 140)} className={`w-1/2 ${i ? "mt-12" : ""}`}>
                  <div className="overflow-hidden rounded-[26px]" style={{ aspectRatio: "3 / 4" }}>
                    {p.photo ? <img src={p.photo} alt={p.name} loading="lazy" className="h-full w-full object-cover" /> : <div className="h-full w-full" style={{ background: PEACH }} />}
                  </div>
                  <figcaption className="mt-4">
                    <p style={{ ...serif, fontSize: fitFont(p.name, "24px", EM.notoSerifDisplayItalic, 64, 2), lineHeight: 1.15 }}>{p.name}</p>
                    {p.link && (
                      <a href={p.link} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-[12.5px] font-medium" style={{ color: MAUVE }}>
                        {p.handle}
                      </a>
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
          {inv.couple.length === 2 && <Rings />}
          {inv.poem && (
            <blockquote {...rv("rise")} className="mx-auto mt-8 max-w-[360px]" style={{ ...serif, fontSize: 21, lineHeight: 1.6 }}>
              {inv.poem.split("\n").map((l, i) => (
                <span key={i} className="block">{l}</span>
              ))}
            </blockquote>
          )}
        </section>
      )}

      {/* ─── GALLERY: swipe through ─── */}
      {inv.has.gallery && (
        <section id={S.gallery} className="py-14">
          <div className="px-6">
            <Head label={t.gallery} title={t.galleryTitle} />
          </div>
          <div {...rv("fade")}>
            <div className="amour-snap flex gap-3 overflow-x-auto px-[11%] pb-2">
              {inv.gallery.map((src, i) => (
                <button key={i} type="button" onClick={() => setView(i)} className="relative shrink-0 basis-[78%] overflow-hidden rounded-[26px]" style={{ scrollSnapAlign: "center" }}>
                  <img src={src} alt="" loading="lazy" className="block aspect-[4/5] w-full object-cover" />
                  <span className="absolute bottom-3 right-4 text-[12px] font-medium text-white" style={{ textShadow: "0 1px 8px rgba(0,0,0,0.45)" }}>
                    {pad2(i + 1)} / {pad2(inv.gallery.length)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── INFO ─── */}
      {inv.has.info && (
        <section id={S.info} className="px-6 py-14">
          <Head label={t.info} title={t.infoTitle} />
          <div className="mx-auto max-w-[380px]">
            {inv.info.map((it, i) => (
              <div key={i} {...rv("rise", i * 80)} className="grid grid-cols-[44px_1fr] gap-3 py-4" style={{ borderTop: `1px solid ${LINE}` }}>
                <span style={{ ...serif, fontSize: 24, lineHeight: 1, color: MAUVE }}>{pad2(i + 1)}</span>
                <div>
                  <p style={{ ...cap, fontSize: 10, letterSpacing: "0.2em", color: MUTED }}>{it.title}</p>
                  <p className="mt-1.5 text-[16px] leading-relaxed">{it.text}</p>
                </div>
              </div>
            ))}
            {inv.tel && (
              <a {...rv("rise")} href={inv.tel} className="mt-4 flex items-center justify-center gap-2 rounded-full py-3.5 text-[14.5px] font-medium" style={{ border: `1px solid ${PLUM}` }}>
                {t.call} · {inv.phone}
              </a>
            )}
          </div>
        </section>
      )}

      {/* ─── RSVP: on a sunset sky, hearts fill when chosen ─── */}
      <section id={S.rsvp} className="px-5 py-16" style={{ background: `linear-gradient(180deg, ${BG} 0%, #F2C9C0 30%, #E5B6C3 70%, ${BG} 100%)` }}>
        <Head label={t.rsvp} title={t.rsvpTitle} />
        <div ref={rsvpBox} {...rv("zoom")} className="mx-auto max-w-[400px] rounded-[30px] px-6 pt-8 pb-7" style={{ background: "rgba(255,255,255,0.82)", boxShadow: "0 30px 60px -36px rgba(74,43,58,0.55)", backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)" }}>
          {rsvp.done ? (
            <div className="py-3 text-center">
              <svg viewBox="28 12 144 104" className="mx-auto block h-16 w-20" aria-hidden>
                <path d={HEART} pathLength={1} className="amour-draw-in" fill="none" stroke={APRICOT} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <p className="mt-4" style={{ ...serif, fontSize: 42, lineHeight: 1.05 }}>{rsvp.t.thanks}</p>
              <p className="mt-3 text-[15px]" style={{ color: MUTED }}>{rsvp.t.received}</p>
              <button type="button" onClick={rsvp.again} className="mt-5 text-[13px] font-medium underline underline-offset-4" style={{ color: MAUVE }}>
                {rsvp.t.another}
              </button>
            </div>
          ) : (
            <>
              <p className="text-center text-[15px] leading-relaxed" style={{ color: MUTED, fontWeight: 300 }}>{t.rsvpHint}</p>
              <label className="mt-6 block">
                <span style={{ ...cap, fontSize: 10, letterSpacing: "0.2em", color: MAUVE }}>{rsvp.t.name}</span>
                <input
                  value={rsvp.name}
                  onChange={(e) => rsvp.setName(e.target.value)}
                  placeholder={rsvp.t.namePlaceholder}
                  className="mt-1 w-full bg-transparent py-2 text-[22px] outline-none placeholder:text-[#CDB3BB]"
                  style={{ ...serif, color: PLUM, borderBottom: `1px solid ${MAUVE}` }}
                />
              </label>
              <p className="mt-7" style={{ ...cap, fontSize: 10, letterSpacing: "0.2em", color: MAUVE }}>{rsvp.t.question}</p>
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
                      className="flex w-full items-center gap-3 rounded-full px-5 py-3.5 text-left transition-colors duration-300"
                      style={{ background: on ? PLUM : "#fff", color: on ? CREAM : PLUM, border: `1px solid ${on ? PLUM : LINE}` }}
                    >
                      <svg viewBox="28 12 144 104" width={22} height={18} aria-hidden className="shrink-0 overflow-visible">
                        <path d={HEART} className="amour-heart" fill={on ? APRICOT : "transparent"} stroke={on ? APRICOT : MAUVE} strokeWidth={10} strokeLinejoin="round" style={{ scale: on ? "1.15" : "1" }} />
                      </svg>
                      <span className="text-[15.5px]">{o.label}</span>
                    </button>
                  );
                })}
              </div>
              {rsvp.error && <p className="mt-3 text-[13px] font-medium text-red-700">{rsvp.error}</p>}
              <button
                type="button"
                onClick={rsvp.submit}
                disabled={!rsvp.canSubmit}
                className="mt-6 w-full rounded-full py-4 text-[15px] font-medium tracking-[0.08em] transition-opacity disabled:opacity-40"
                style={{ background: PLUM, color: CREAM, boxShadow: "0 16px 30px -16px rgba(74,43,58,0.7)" }}
              >
                {rsvp.loading ? rsvp.t.sending : rsvp.t.send}
              </button>
            </>
          )}
        </div>
      </section>

      {/* ─── WISHES: love notes ─── */}
      <section id={S.wishes} className="px-5 py-16">
        <Head label={t.wishes} title={t.wishesTitle} />
        <div {...rv("rise")} className="mx-auto max-w-[400px] rounded-[28px] p-5" style={{ background: "#fff", border: `1px solid ${LINE}`, boxShadow: "0 24px 50px -40px rgba(74,43,58,0.5)" }}>
          <input
            value={wishes.name}
            onChange={(e) => wishes.setName(e.target.value)}
            placeholder={wishes.t.namePlaceholder}
            aria-label={wishes.t.name}
            className="w-full rounded-full px-4 py-3 text-[15px] outline-none"
            style={{ ...field, background: BG }}
          />
          <textarea
            value={wishes.text}
            onChange={(e) => wishes.setText(e.target.value)}
            placeholder={wishes.t.messagePlaceholder}
            aria-label={wishes.t.message}
            rows={4}
            maxLength={WISH_MAX}
            className="mt-3 w-full resize-none rounded-[20px] px-4 py-3 text-[15px] leading-relaxed outline-none"
            style={{ ...field, background: BG }}
          />
          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="text-[12px]" style={{ color: wishes.error ? "#b91c1c" : MUTED }}>
              {wishes.error || (wishes.sent ? wishes.t.sent : `${wishes.text.length}/${WISH_MAX}`)}
            </span>
            <button type="button" onClick={wishes.submit} disabled={!wishes.canSubmit} className="rounded-full px-6 py-3 text-[14px] font-medium transition-opacity disabled:opacity-40" style={{ background: PLUM, color: CREAM }}>
              {wishes.loading ? wishes.t.sending : wishes.t.send}
            </button>
          </div>
        </div>

        <div className="mx-auto mt-8 max-w-[400px] space-y-3">
          {wishes.list.length === 0 && <p className="py-4 text-center" style={{ ...serif, fontSize: 20, color: MUTED }}>{wishes.t.empty}</p>}
          {(showAll ? wishes.list : wishes.list.slice(0, 4)).map((m, i) => (
            <figure key={m.id} className="relative rounded-[24px] px-6 pt-7 pb-5" style={{ background: i % 2 ? "#F8E4DA" : "#fff", border: `1px solid ${LINE}` }}>
              <span aria-hidden className="absolute left-5 top-1" style={{ fontFamily: DISPLAY, fontStyle: "italic", fontSize: 56, lineHeight: 1, color: GOLD, opacity: 0.6 }}>“</span>
              <p className="relative whitespace-pre-line break-words text-[15.5px] leading-relaxed">{m.message}</p>
              <figcaption className="mt-3 flex items-baseline justify-between gap-2">
                <span className="min-w-0 truncate" style={{ ...serif, fontSize: 18, color: MAUVE }}>— {m.sender_name}</span>
                <span className="shrink-0 text-[11px]" style={{ color: MUTED }}>{wishes.date(m.created_at)}</span>
              </figcaption>
            </figure>
          ))}
          {wishes.list.length > 4 && (
            <button type="button" onClick={() => setShowAll((v) => !v)} className="mx-auto mt-2 block rounded-full px-5 py-2.5 text-[13px] font-medium" style={{ border: `1px solid ${LINE}`, background: "#fff" }}>
              {showAll ? wishes.t.less : wishes.t.more(wishes.list.length - 4)}
            </button>
          )}
        </div>
      </section>

      {/* ─── FOOTER: plum dusk, closing words + heart + contact ─── */}
      <footer className="relative overflow-hidden pb-28 text-center" style={{ background: PLUM, color: CREAM }}>
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(120% 55% at 50% 0%, rgba(233,150,125,0.5) 0%, rgba(233,150,125,0) 70%)" }} />
        <CanvasFx kind="bokeh" colors={["#FFD9C2", "#F4C7B0", "#E8B4C0"]} density={0.5} />
        <div className="relative px-6 pt-12">
          <HeartLine color={PEACH} />
          <p className="mt-4" style={{ ...cap, color: PEACH }}>{t.withLove}</p>
          <p className="mt-3" style={{ ...serif, fontSize: fitFont(inv.names, "46px", EM.notoSerifDisplayItalic), lineHeight: 1.08 }}>
            {inv.names[0]}
            {inv.names[1] && (
              <>
                {" "}
                <span style={{ fontFamily: AMP, fontStyle: "normal", color: PEACH }}>&amp;</span> {inv.names[1]}
              </>
            )}
          </p>
          <p className="mt-3 text-[15px]" style={{ color: "rgba(255,246,240,0.75)", fontWeight: 300 }}>{t.footer}</p>
          <FooterNote
            t={t}
            className="mt-12"
            theme={{ color: CREAM, muted: "rgba(255,246,240,0.7)", accent: APRICOT, line: "rgba(255,246,240,0.25)", font: SANS, display: DISPLAY, displayStyle: { fontStyle: "italic", fontWeight: 300, fontSize: 30 }, button: { background: CREAM, color: PLUM } }}
          />
        </div>
      </footer>

      {view !== null && <Lightbox urls={inv.gallery} index={view} onClose={() => setView(null)} onIndex={setView} closeLabel={t.close} />}
    </div>
  );
}
