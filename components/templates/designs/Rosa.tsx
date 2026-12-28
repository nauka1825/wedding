"use client";

/**
 * Rosa — a romantic evening in rose and wine. Blush paper, rose pink and
 * deep wine; thin rules and one small rose emoji between the big moments
 * instead of drawn flowers. The day stands on a solid wine card, photos keep
 * soft rounded corners and petals drift over the hero and the footer
 * (canvas). Playfair italic headings over Onest.
 */
import { useRef, useState, type CSSProperties } from "react";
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
import { burstConfetti, CanvasFx } from "../kit/canvas";
import { PaymentLock } from "../kit/nav";
import { Deck } from "../kit/gallery";

const PAPER = "#FFF7F4";
const SOFT = "#FCEDEF";
const PETAL = "#F7D4DA";
const ROSE = "#D9577A";
const DEEP = "#A8264B";
const WINE = "#5E1530";
const INK = "#3B1626";
const MUTED = "#8A5F6C";
const LINE = "rgba(168,38,75,0.16)";
const CREAM = "#FFF4F1";

const DISPLAY = "'Playfair', 'Playfair Display', Georgia, serif";
const SANS = "'Onest', system-ui, sans-serif";
const FONTS =
  "@import url('https://fonts.googleapis.com/css2?family=Playfair:ital,wght@0,400;0,500;1,400;1,500&family=Onest:wght@300;400;500;600;700&display=swap');";

const cap: CSSProperties = { fontFamily: SANS, fontSize: 11, fontWeight: 600, letterSpacing: "0.28em", textTransform: "uppercase" };
const italic: CSSProperties = { fontFamily: DISPLAY, fontStyle: "italic", fontWeight: 400 };
const lining: CSSProperties = { fontVariantNumeric: "lining-nums" };

/* ─── Pieces ───────────────────────────────────────────────────────────── */

/** The one ornament: a small rose. */
function Rose({ size = 24 }: { size?: number }) {
  return <span aria-hidden className="inline-block" style={{ fontSize: size, lineHeight: 1, letterSpacing: 0, fontStyle: "normal" }}>🌹</span>;
}

function Head({ label, title }: { label?: string; title?: string }) {
  return (
    <div className="mb-9 text-center">
      <div {...rv("fade")} className="flex items-center justify-center gap-3" style={{ ...cap, color: DEEP }}>
        <span className="h-px w-8" style={{ background: ROSE, opacity: 0.5 }} />
        {label ?? <Rose />}
        <span className="h-px w-8" style={{ background: ROSE, opacity: 0.5 }} />
      </div>
      {title && <RevealWords as="h2" text={title} className="mt-4 block" style={{ ...italic, fontSize: fitFont(title, "38px", EM.playfairItalic), lineHeight: 1.12, color: WINE }} />}
    </div>
  );
}

/** Between sections: a thin rule that fades out to both sides of a rose. */
function Divider() {
  return (
    <div {...rv("pop")} className="mx-auto flex w-[76%] max-w-[320px] items-center gap-4 py-4">
      <span className="h-px flex-1" style={{ background: `linear-gradient(90deg, transparent, ${ROSE})`, opacity: 0.6 }} />
      <Rose size={22} />
      <span className="h-px flex-1" style={{ background: `linear-gradient(90deg, ${ROSE}, transparent)`, opacity: 0.6 }} />
    </div>
  );
}

export default function Rosa({ wedding, defaultLang = "kk" }: { wedding: Wedding; defaultLang?: Lang }) {
  // The language is chosen on the opening screen (WeddingLanguageGate).
  const lang = defaultLang;
  const inv = buildInvite(wedding, lang, "man");
  const t = inv.t;
  const [view, setView] = useState<number | null>(null);
  const rsvpBox = useRef<HTMLDivElement>(null);
  const rsvp = useRsvp(inv.id, inv.lang, inv.kind, () => burstConfetti([ROSE, PETAL, DEEP, "#ffffff"], rsvpBox.current));
  const wishes = useWishes(inv.id, inv.lang, inv.kind);
  const [showAll, setShowAll] = useState(false);
  const field: CSSProperties = { background: PAPER, border: `1px solid ${LINE}`, color: INK };

  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ background: PAPER, color: INK, fontFamily: SANS }}>
      <StaticCss css={FONTS} />
      {inv.locked && <PaymentLock text={t.locked} font={DISPLAY} />}
      <FloatingMusic src={inv.song} color={CREAM} background={DEEP} />

      {/* ─── HERO: the whole photo, edge to edge, fading into the names ─── */}
      <header id={S.hero} className="relative overflow-hidden pb-16 text-center">
        <CanvasFx kind="petals" colors={[ROSE, "#EFA3B5", PETAL]} density={0.6} style={softBottom} />
        <HeroPhoto src={inv.mainPhoto} fallback={PETAL} fade fadeHeight={26} />

        <div className="relative px-6">
          <h1 className="relative mt-4 hero-in" style={{ ...italic, fontSize: fitFont(inv.names, "clamp(44px, 13vw, 62px)", EM.playfairItalic), lineHeight: 1.02, color: WINE, ["--d" as string]: "250ms" }}>
            {inv.names[0]}
            {inv.names[1] && (
              <>
                <span className="my-1 block" style={{ fontSize: "0.62em", color: ROSE }}>&amp;</span>
                {inv.names[1]}
              </>
            )}
          </h1>
          {inv.date && (
            <div className="relative mx-auto mt-8 flex w-fit items-center gap-3 hero-in" style={{ ["--d" as string]: "450ms" }}>
              <span className="h-px w-8" style={{ background: ROSE, opacity: 0.6 }} />
              <span style={{ ...cap, letterSpacing: "0.22em", color: INK }}>{inv.dots}</span>
              {inv.date.time && <span className="text-[13px] font-medium" style={{ color: MUTED }}>{inv.date.time}</span>}
              <span className="h-px w-8" style={{ background: ROSE, opacity: 0.6 }} />
            </div>
          )}
        </div>
      </header>

      {/* ─── INVITATION ─── */}
      <section id={S.invite} className="relative px-6 pt-6 pb-14 text-center">
        <Head />
        <div {...rv("rise")} className="mx-auto max-w-[380px]">
          {inv.invitation.split("\n").map((line, i) => (
            <p key={i} className={i ? "mt-4" : ""} style={i ? { fontSize: 16.5, lineHeight: 1.7, color: MUTED } : { ...italic, fontSize: 26, lineHeight: 1.3, color: WINE }}>
              {line}
            </p>
          ))}
        </div>
        {inv.organizer && (
          <div {...rv("rise")} className="mx-auto mt-9 w-fit">
            <p style={{ ...cap, fontSize: 10, color: MUTED }}>{t.hosts}</p>
            <p className="mt-2" style={{ ...italic, fontSize: 26, color: DEEP }}>{inv.organizer}</p>
          </div>
        )}
      </section>

      <Divider />

      {/* ─── DATE: a solid wine card ─── */}
      {inv.date && (
        <section id={S.date} className="px-6 py-14 text-center">
          <Head label={t.date} title={t.save} />
          <div {...rv("zoom")} data-rv-side="none" className="mx-auto max-w-[360px]">
            <div className="rounded-[28px] px-5 py-10" style={{ background: WINE, color: CREAM, boxShadow: "0 30px 60px -36px rgba(94,21,48,0.8)" }}>
              <p style={{ ...cap, fontSize: 12.5, color: PETAL }}>{inv.month}</p>
              <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <p className="py-2.5" style={{ ...cap, fontSize: 10.5, letterSpacing: "0.18em", color: CREAM, borderTop: "1px solid rgba(247,212,218,0.35)", borderBottom: "1px solid rgba(247,212,218,0.35)" }}>{inv.weekday}</p>
                <p style={{ fontFamily: DISPLAY, fontWeight: 400, fontSize: 100, lineHeight: 1, color: CREAM, ...lining }}>{pad2(inv.date.day)}</p>
                <p className="py-2.5" style={{ ...cap, fontSize: 10.5, letterSpacing: "0.18em", color: CREAM, borderTop: "1px solid rgba(247,212,218,0.35)", borderBottom: "1px solid rgba(247,212,218,0.35)", ...lining }}>{inv.date.time ?? inv.date.year}</p>
              </div>
              {inv.date.time && <p className="mt-4" style={{ ...italic, fontSize: 24, color: PETAL, ...lining }}>{inv.date.year}</p>}
            </div>
          </div>
          <LiveCountdown date={inv.date?.date}>
            {(cd) =>
              cd && cd.state !== "past" && (
                <div {...rv("rise", 100)} className="mx-auto mt-9 max-w-[360px] tabular-nums">
                  <p style={{ ...cap, fontSize: 10.5, color: DEEP }}>{cd.state === "today" ? t.today : t.countdown}</p>
                  {cd.state === "before" && (
                    <div className="mt-4 grid grid-cols-4 gap-2.5">
                      {cd.parts.map((v, i) => (
                        <div key={i} className="flex aspect-square flex-col items-center justify-center" style={{ background: i % 2 ? "#fff" : SOFT, border: `1px solid ${LINE}`, borderRadius: 18 }}>
                          <span style={{ fontFamily: DISPLAY, fontSize: 28, lineHeight: 1, color: WINE, fontVariantNumeric: "tabular-nums" }}>{i ? pad2(v) : v}</span>
                          <span className="mt-1" style={{ ...cap, fontSize: 8.5, letterSpacing: "0.14em", color: MUTED }}>{t.unitsShort[i]}</span>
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

      {/* ─── PROGRAM: times along a thin line ─── */}
      {inv.has.program && (
        <section id={S.program} className="px-6 py-16" style={{ background: SOFT }}>
          <Head label={t.program} title={t.programFull} />
          <ol className="relative mx-auto max-w-[370px]">
            <span aria-hidden className="absolute bottom-8 left-[9px] top-8 w-px" style={{ background: ROSE, opacity: 0.5 }} />
            {inv.program.map((p, i) => (
              <li key={i} {...rv("rise", i * 90)} className="relative flex items-center gap-4 py-2.5">
                <span aria-hidden className="relative z-10 ml-1 h-[11px] w-[11px] shrink-0 rounded-full" style={{ background: DEEP, boxShadow: `0 0 0 4px ${SOFT}` }} />
                <div className="flex-1 rounded-[20px] px-4 py-3 text-left" style={{ background: "#fff", border: `1px solid ${LINE}` }}>
                  <p style={{ ...italic, fontSize: 22, lineHeight: 1.1, color: DEEP }}>{p.time || "—"}</p>
                  <p className="mt-1 text-[15.5px] leading-snug">{p.title}</p>
                </div>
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
            <div {...rv("zoom")} className="mx-auto max-w-[360px]">
              <img src={inv.venuePhoto} alt="" loading="lazy" className="block w-full rounded-[24px] object-cover" style={{ boxShadow: "0 28px 50px -32px rgba(94,21,48,0.6)" }} />
            </div>
          )}
          {inv.venueAddress && (
            <p {...rv("rise")} className={`mx-auto max-w-[340px] text-[16.5px] leading-relaxed ${inv.venuePhoto ? "mt-8" : "mt-2"}`} style={{ color: INK }}>
              {inv.venueAddress}
            </p>
          )}
          {inv.location.mapsUrl && (
            <a {...rv("rise")} href={inv.location.mapsUrl} target="_blank" rel="noopener noreferrer" className="mx-auto mt-6 flex w-fit items-center gap-2 rounded-full px-6 py-3 text-[14px] font-semibold" style={{ border: `1.5px solid ${DEEP}`, color: DEEP }}>
              {t.route} →
            </a>
          )}
        </section>
      )}

      <Divider />

      {/* ─── COUPLE ─── */}
      {inv.has.couple && (
        <section id={S.couple} className="px-6 py-14 text-center">
          <Head label={t.couple} title={inv.coupleLine} />
          {inv.couple.length > 0 && (
            <div className="mx-auto flex max-w-[380px] justify-center gap-4">
              {inv.couple.map((p, i) => (
                <figure key={i} {...rv("rise", i * 140)} className={`w-1/2 ${i ? "mt-12" : ""}`}>
                  <div className="overflow-hidden rounded-[22px]" style={{ aspectRatio: "3 / 4", boxShadow: "0 24px 44px -28px rgba(94,21,48,0.6)" }}>
                    {p.photo ? <img src={p.photo} alt={p.name} loading="lazy" className="h-full w-full object-cover" /> : <div className="h-full w-full" style={{ background: PETAL }} />}
                  </div>
                  <figcaption className="mt-4">
                    <p style={{ ...italic, fontSize: fitFont(p.name, "23px", EM.playfairItalic, 64, 2), lineHeight: 1.15, color: WINE }}>{p.name}</p>
                    {p.link && (
                      <a href={p.link} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-[12.5px] font-medium" style={{ color: ROSE }}>
                        {p.handle}
                      </a>
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
          {inv.poem && (
            <blockquote {...rv("rise")} className="mx-auto mt-12 max-w-[360px]" style={{ ...italic, fontSize: 20, lineHeight: 1.6, color: INK }}>
              {inv.poem.split("\n").map((l, i) => (
                <span key={i} className="block">{l}</span>
              ))}
            </blockquote>
          )}
        </section>
      )}

      {/* ─── GALLERY ─── */}
      {inv.has.gallery && (
        <section id={S.gallery} className="px-5 py-14">
          <Head label={t.gallery} title={t.galleryTitle} />
          <Deck photos={inv.gallery} onOpen={setView} color={DEEP} />
        </section>
      )}

      {/* ─── INFO ─── */}
      {inv.has.info && (
        <section id={S.info} className="px-6 py-14">
          <Head label={t.info} title={t.infoTitle} />
          <div className="mx-auto max-w-[380px] space-y-3">
            {inv.info.map((it, i) => (
              <div key={i} {...rv("rise", i * 80)} className="rounded-[22px] px-5 py-4" style={{ background: "#fff", border: `1px solid ${LINE}` }}>
                <div>
                  <p style={{ ...cap, fontSize: 10, letterSpacing: "0.2em", color: DEEP }}>{it.title}</p>
                  <p className="mt-1.5 text-[15.5px] leading-relaxed">{it.text}</p>
                </div>
              </div>
            ))}
            {inv.tel && (
              <a {...rv("rise")} href={inv.tel} className="flex items-center justify-center gap-2 rounded-full py-3.5 text-[14.5px] font-semibold" style={{ border: `1.5px solid ${DEEP}`, color: DEEP }}>
                {t.call} · {inv.phone}
              </a>
            )}
          </div>
        </section>
      )}

      {/* ─── RSVP ─── */}
      <section id={S.rsvp} className="px-5 py-16" style={{ background: SOFT }}>
        <Head label={t.rsvp} title={t.rsvpTitle} />
        <div ref={rsvpBox} {...rv("zoom")} className="mx-auto max-w-[400px] rounded-[32px] px-6 pt-8 pb-7" style={{ background: "#fff", boxShadow: "0 26px 60px -34px rgba(94,21,48,0.5)" }}>
          {rsvp.done ? (
            <div className="py-3 text-center">
              <Rose size={38} />
              <p className="mt-4" style={{ ...italic, fontSize: 40, lineHeight: 1.05, color: WINE }}>{rsvp.t.thanks}</p>
              <p className="mt-3 text-[15px]" style={{ color: MUTED }}>{rsvp.t.received}</p>
              <button type="button" onClick={rsvp.again} className="mt-5 text-[13px] font-semibold underline underline-offset-4" style={{ color: DEEP }}>
                {rsvp.t.another}
              </button>
            </div>
          ) : (
            <>
              <p className="text-center text-[15px] leading-relaxed" style={{ color: MUTED }}>{t.rsvpHint}</p>
              <label className="mt-6 block">
                <span style={{ ...cap, fontSize: 10, letterSpacing: "0.2em", color: DEEP }}>{rsvp.t.name}</span>
                <input
                  value={rsvp.name}
                  onChange={(e) => rsvp.setName(e.target.value)}
                  placeholder={rsvp.t.namePlaceholder}
                  className="mt-1 w-full bg-transparent py-2 text-[21px] outline-none placeholder:text-[#D8B1BC]"
                  style={{ ...italic, color: INK, borderBottom: `1.5px solid ${ROSE}` }}
                />
              </label>
              <p className="mt-7" style={{ ...cap, fontSize: 10, letterSpacing: "0.2em", color: DEEP }}>{rsvp.t.question}</p>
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
                      className="flex w-full items-center gap-3 rounded-full py-3.5 px-5 text-left transition-colors duration-300"
                      style={{ background: on ? WINE : PAPER, color: on ? CREAM : INK, border: `1px solid ${on ? WINE : LINE}` }}
                    >
                      <span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full" style={{ border: `1.5px solid ${on ? PETAL : ROSE}` }}>
                        <span className="block h-2.5 w-2.5 rounded-full transition-transform duration-300" style={{ background: PETAL, transform: `scale(${on ? 1 : 0})` }} />
                      </span>
                      <span className="text-[15.5px] font-medium">{o.label}</span>
                    </button>
                  );
                })}
              </div>
              {rsvp.error && <p className="mt-3 text-[13px] font-medium text-red-700">{rsvp.error}</p>}
              <button
                type="button"
                onClick={rsvp.submit}
                disabled={!rsvp.canSubmit}
                className="mt-6 w-full rounded-full py-4 text-[15px] font-semibold tracking-[0.06em] transition-opacity disabled:opacity-40"
                style={{ background: `linear-gradient(135deg, ${ROSE}, ${DEEP})`, color: "#fff", boxShadow: "0 14px 30px -14px rgba(168,38,75,0.7)" }}
              >
                {rsvp.loading ? rsvp.t.sending : rsvp.t.send}
              </button>
            </>
          )}
        </div>
      </section>

      {/* ─── WISHES: petal notes ─── */}
      <section id={S.wishes} className="px-5 py-16">
        <Head label={t.wishes} title={t.wishesTitle} />
        <div {...rv("rise")} className="mx-auto max-w-[400px] rounded-[28px] p-5" style={{ background: "#fff", border: `1px solid ${LINE}`, boxShadow: "0 20px 50px -36px rgba(94,21,48,0.45)" }}>
          <input
            value={wishes.name}
            onChange={(e) => wishes.setName(e.target.value)}
            placeholder={wishes.t.namePlaceholder}
            aria-label={wishes.t.name}
            className="w-full rounded-full px-4 py-3 text-[15px] outline-none"
            style={field}
          />
          <textarea
            value={wishes.text}
            onChange={(e) => wishes.setText(e.target.value)}
            placeholder={wishes.t.messagePlaceholder}
            aria-label={wishes.t.message}
            rows={4}
            maxLength={WISH_MAX}
            className="mt-3 w-full resize-none rounded-[20px] px-4 py-3 text-[15px] leading-relaxed outline-none"
            style={field}
          />
          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="text-[12px]" style={{ color: wishes.error ? "#b91c1c" : MUTED }}>
              {wishes.error || (wishes.sent ? wishes.t.sent : `${wishes.text.length}/${WISH_MAX}`)}
            </span>
            <button type="button" onClick={wishes.submit} disabled={!wishes.canSubmit} className="rounded-full px-6 py-3 text-[14px] font-semibold transition-opacity disabled:opacity-40" style={{ background: WINE, color: CREAM }}>
              {wishes.loading ? wishes.t.sending : wishes.t.send}
            </button>
          </div>
        </div>

        <div className="mx-auto mt-8 max-w-[400px] space-y-3">
          {wishes.list.length === 0 && <p className="py-4 text-center" style={{ ...italic, fontSize: 20, color: MUTED }}>{wishes.t.empty}</p>}
          {(showAll ? wishes.list : wishes.list.slice(0, 4)).map((m, i) => (
            <div key={m.id} className={i % 2 ? "ml-8" : "mr-8"}>
              <div className="px-5 py-4" style={{ background: i % 2 ? SOFT : "#fff", border: `1px solid ${LINE}`, borderRadius: i % 2 ? "26px 26px 6px 26px" : "26px 26px 26px 6px" }}>
                <div className="flex items-center gap-2">
                  <span className="min-w-0 truncate" style={{ ...italic, fontSize: 18, color: WINE }}>{m.sender_name}</span>
                  <span className="ml-auto shrink-0 text-[11px]" style={{ color: MUTED }}>{wishes.date(m.created_at)}</span>
                </div>
                <p className="mt-2 whitespace-pre-line break-words text-[15px] leading-relaxed">{m.message}</p>
              </div>
            </div>
          ))}
          {wishes.list.length > 4 && (
            <button type="button" onClick={() => setShowAll((v) => !v)} className="mx-auto mt-2 block rounded-full px-5 py-2.5 text-[13px] font-semibold" style={{ border: `1px solid ${LINE}`, color: DEEP, background: "#fff" }}>
              {showAll ? wishes.t.less : wishes.t.more(wishes.list.length - 4)}
            </button>
          )}
        </div>
      </section>

      {/* ─── FOOTER: wine, petals, closing words + heart + contact ─── */}
      <footer className="relative overflow-hidden pb-28 pt-16 text-center" style={{ background: WINE, color: CREAM }}>
        <CanvasFx kind="petals" colors={["#F2A7B4", "#E2809A", "#FCE3E8"]} density={0.6} />
        <div className="relative px-6">
          <div {...rv("pop")} className="mb-6">
            <Rose size={30} />
          </div>
          <p style={{ ...cap, color: "#F2A7B4" }}>{t.withLove}</p>
          <p className="mt-3" style={{ ...italic, fontSize: fitFont(inv.names, "44px", EM.playfairItalic), lineHeight: 1.08 }}>{inv.coupleLine}</p>
          <p className="mt-3 text-[15px]" style={{ color: "rgba(255,244,241,0.75)" }}>{t.footer}</p>
          <FooterNote
            t={t}
            className="mt-12"
            theme={{ color: CREAM, muted: "rgba(255,244,241,0.7)", accent: "#F2A7B4", line: "rgba(255,244,241,0.25)", font: SANS, display: DISPLAY, displayStyle: { fontStyle: "italic", fontSize: 30 }, button: { background: CREAM, color: WINE } }}
          />
        </div>
      </footer>

      {view !== null && <Lightbox urls={inv.gallery} index={view} onClose={() => setView(null)} onIndex={setView} closeLabel={t.close} />}
    </div>
  );
}
