"use client";

/**
 * Riviera — clear sea water. White and pale water blue, one deeper water tone
 * for accents, a lot of air. No frames or patterns: the date, the RSVP and the
 * footer sit on soft water-blue surfaces, lists are split by hairlines and
 * photos are whole with soft rounded corners.
 * Forum + Mulish with Spectral italics.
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
import { burstConfetti, CanvasFx } from "../kit/canvas";
import { PaymentLock } from "../kit/nav";
import { Slats } from "../kit/gallery";

const WHITE = "#FFFFFF";
const FOAM = "#F5FBFD";
const WATER = "#DCF0F6";
const AQUA = "#A5D8E6";
const DEEP = "#1C6F8C";
const INK = "#12323E";
const MUTED = "#54717C";
const SURFACE = "linear-gradient(170deg, #E3F4F9 0%, #BFE4EE 100%)";

const ROMAN = "'Forum', 'Cormorant Garamond', serif";
const SANS = "'Mulish', system-ui, sans-serif";
const ITALIC = "'Spectral', Georgia, serif";
const FONTS =
  "@import url('https://fonts.googleapis.com/css2?family=Forum&family=Mulish:wght@400;500;600;700;800&family=Spectral:ital,wght@1,300;1,400;1,500&display=swap');";

const HEART = "M12 21.2l-1.45-1.32C5.4 15.2 2 12.12 2 8.35 2 5.27 4.42 2.85 7.5 2.85c1.74 0 3.41.81 4.5 2.09 1.09-1.28 2.76-2.09 4.5-2.09 3.08 0 5.5 2.42 5.5 5.5 0 3.77-3.4 6.85-8.55 11.54L12 21.2z";
function Head({ kicker, title }: { kicker?: string; title: string }) {
  return (
    <div className="mb-9 text-center">
      {kicker && (
        <p {...rv("fade")} style={{ fontFamily: ITALIC, fontStyle: "italic", fontSize: 20, color: DEEP }}>
          {kicker}
        </p>
      )}
      <RevealWords as="h2" text={title} style={{ fontFamily: ROMAN, fontSize: fitFont(title, "clamp(32px, 9vw, 40px)", EM.forum + 0.02), lineHeight: 1.05, color: INK, marginTop: 6, letterSpacing: "0.02em" }} />
      <span {...rv("fade")} data-rv-side="none" className="mx-auto mt-5 block h-px w-14" style={{ background: AQUA }} />
    </div>
  );
}

function Btn({ href, children, external }: { href: string; children: ReactNode; external?: boolean }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-[13px] font-extrabold uppercase tracking-[0.12em] transition-transform active:scale-95"
      style={{ background: DEEP, color: WHITE, fontFamily: SANS }}
    >
      {children}
    </a>
  );
}

const photoShadow = "0 22px 40px -28px rgba(18,50,62,0.5)";

export default function Riviera({ wedding, defaultLang = "kk" }: { wedding: Wedding; defaultLang?: Lang }) {
  // The language is chosen on the opening screen (WeddingLanguageGate).
  const lang = defaultLang;
  const inv = buildInvite(wedding, lang, "akhbosaga");
  const t = inv.t;
  const [view, setView] = useState<number | null>(null);
  const rsvpBox = useRef<HTMLDivElement>(null);
  const rsvp = useRsvp(inv.id, inv.lang, inv.kind, () => burstConfetti([DEEP, AQUA, WATER, WHITE], rsvpBox.current));
  const wishes = useWishes(inv.id, inv.lang, inv.kind);
  const [showAll, setShowAll] = useState(false);
  const canSend = rsvp.canSubmit || rsvp.loading;

  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ background: FOAM, color: INK, fontFamily: SANS }}>
      <StaticCss css={FONTS} />
      {inv.locked && <PaymentLock text={t.locked} font={ROMAN} />}
      <FloatingMusic src={inv.song} color={WHITE} background={DEEP} />

      {/* ─── HERO ─── */}
      <header id={S.hero} className="relative overflow-hidden pb-14">
        <CanvasFx kind="bokeh" colors={[WHITE, WATER, AQUA]} density={0.6} style={softBottom} />
        <HeroPhoto src={inv.mainPhoto} fallback={WATER} fade fadeHeight={30} />
        <div className="relative px-6 text-center">
          <h1 className="relative hero-in" style={{ fontFamily: ROMAN, fontSize: fitFont(inv.names, "clamp(46px, 13vw, 62px)", EM.forum + 0.02), lineHeight: 1, letterSpacing: "0.02em", ["--d" as string]: "250ms" }}>
            {inv.names[0]}
            {inv.names[1] && (
              <>
                <span className="block" style={{ fontFamily: ITALIC, fontStyle: "italic", fontSize: 32, color: DEEP }}>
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
      </header>

      {/* ─── INVITATION ─── */}
      <section id={S.invite} className="relative px-6 py-16 scroll-mt-4" style={{ background: WHITE }}>
        <div {...rv("rise")} className="mx-auto max-w-[360px] text-center">
            {inv.invitation.split("\n").map((line, i) => (
              <p key={i} className={i ? "mt-4" : ""} style={i ? { fontSize: 16, lineHeight: 1.75, fontWeight: 500, color: MUTED } : { fontFamily: ROMAN, fontSize: 27, lineHeight: 1.3, color: INK }}>
                {line}
              </p>
            ))}
            {inv.organizer && (
              <p className="mt-6" style={{ fontFamily: ITALIC, fontStyle: "italic", fontSize: 21, color: DEEP }}>
                {t.hosts}: {inv.organizer}
              </p>
            )}
        </div>
        {inv.extraPhoto && (
          <img {...rv("zoom")} src={inv.extraPhoto} alt="" loading="lazy" className="mx-auto mt-10 block aspect-[3/4] w-full max-w-[400px] rounded-[24px] object-cover" style={{ boxShadow: photoShadow }} />
        )}
      </section>

      {/* ─── DATE: a soft water-blue card ─── */}
      {inv.date && (
        <section id={S.date} className="relative px-5 py-16 scroll-mt-4">
          <Head kicker={t.date} title={t.save} />
          <div {...rv("zoom")} data-rv-side="none" className="mx-auto w-[88%] max-w-[340px] overflow-hidden rounded-[28px]" style={{ background: SURFACE, boxShadow: "0 26px 44px -30px rgba(28,111,140,0.6)" }}>
            <div className="flex flex-col items-center px-5 py-10 text-center" style={{ color: INK }}>
              <span className="text-[12px] font-extrabold uppercase tracking-[0.3em]">{inv.weekday}</span>
              <div className="mt-3 flex w-full items-center gap-4">
                <span className="h-px flex-1" style={{ background: DEEP, opacity: 0.3 }} />
                <span style={{ fontFamily: ROMAN, fontSize: 104, lineHeight: 0.95 }}>{inv.date.day}</span>
                <span className="h-px flex-1" style={{ background: DEEP, opacity: 0.3 }} />
              </div>
              <span className="mt-1" style={{ fontFamily: ITALIC, fontStyle: "italic", fontSize: 26, color: DEEP }}>{inv.month}</span>
              <span className="mt-3 inline-flex items-center gap-2.5 text-[12px] font-bold tracking-[0.3em]">
                {inv.date.year}
                {inv.date.time && (
                  <>
                    <svg aria-hidden viewBox="0 0 24 24" width={11} height={11} fill={DEEP}><path d={HEART} /></svg>
                    {inv.date.time}
                  </>
                )}
              </span>
            </div>
          </div>
          <LiveCountdown date={inv.date?.date}>
            {(cd) => cd && cd.state !== "past" && (
            <div {...rv("rise", 100)} className="mt-10 tabular-nums">
              <p className="text-center text-[12px] font-extrabold uppercase tracking-[0.24em]" style={{ color: MUTED }}>{cd.state === "today" ? t.today : t.countdown}</p>
              {cd.state === "before" && (
                <div className="mx-auto mt-4 grid max-w-[360px] grid-cols-4">
                  {cd.parts.map((v, i) => (
                    <div key={i} className="text-center" style={i ? { borderLeft: `1px solid ${AQUA}` } : undefined}>
                      <p style={{ fontFamily: ROMAN, fontSize: 36, color: DEEP, lineHeight: 1.1 }}>{i ? pad2(v) : v}</p>
                      <p className="mt-1 text-[10.5px] font-bold uppercase tracking-[0.14em]" style={{ color: MUTED }}>{t.unitsShort[i]}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
            )}
          </LiveCountdown>
        </section>
      )}

      {/* ─── PROGRAM: a plain list ─── */}
      {inv.has.program && (
        <section id={S.program} className="relative px-6 py-16 scroll-mt-4" style={{ background: WHITE }}>
          <Head kicker={t.program} title={t.programFull} />
          <div className="mx-auto max-w-[380px]">
            {inv.program.map((p, i) => (
              <div key={i} {...rv("rise", i * 80)} className="flex items-center gap-5 py-5" style={i ? { borderTop: `1px solid ${WATER}` } : undefined}>
                <span className="min-w-[78px] tabular-nums" style={{ color: DEEP, fontFamily: ROMAN, fontSize: 28, lineHeight: 1 }}>
                  {p.time || "♡"}
                </span>
                <span className="text-[16px] font-semibold leading-snug">{p.title}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ─── VENUE ─── */}
      {inv.has.venue && (
        <section id={S.venue} className="relative px-5 py-16 scroll-mt-4">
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
        <section id={S.couple} className="relative px-5 py-16 scroll-mt-4" style={{ background: WHITE }}>
          <Head kicker={t.couple} title={inv.coupleLine} />
          {inv.couple.length > 0 && (
            <div className={`mx-auto grid max-w-[400px] gap-4 ${inv.couple.length === 2 ? "grid-cols-2" : "max-w-[220px] grid-cols-1"}`}>
              {inv.couple.map((p, i) => (
                <figure key={i} {...rv("rise", i * 120)} className="text-center">
                  {p.photo ? (
                    <img src={p.photo} alt={p.name} loading="lazy" className="block aspect-[3/4] w-full rounded-[22px] object-cover" style={{ boxShadow: photoShadow }} />
                  ) : (
                    <div className="aspect-[3/4] rounded-[22px]" style={{ background: WATER }} />
                  )}
                  <figcaption className="mt-3">
                    <p style={{ fontFamily: ROMAN, fontSize: fitFont(p.name, "24px", EM.forum, 64, 2) }}>{p.name}</p>
                    {p.link && (
                      <a href={p.link} target="_blank" rel="noopener noreferrer" className="text-[12px] font-bold" style={{ color: DEEP }}>
                        {p.handle}
                      </a>
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
          {inv.poem && (
            <blockquote {...rv("blur")} className="mx-auto mt-10 max-w-[340px] text-center" style={{ fontFamily: ITALIC, fontStyle: "italic", fontSize: 21, lineHeight: 1.55, color: DEEP }}>
              {inv.poem.split("\n").map((l, i) => (
                <span key={i} className="block">{l}</span>
              ))}
            </blockquote>
          )}
        </section>
      )}

      {/* ─── GALLERY: strips, the chosen one opens ─── */}
      {inv.has.gallery && (
        <section id={S.gallery} className="relative px-5 py-16 scroll-mt-4">
          <Head kicker={t.gallery} title={t.galleryTitle} />
          <Slats photos={inv.gallery} onOpen={setView} />
        </section>
      )}

      {/* ─── INFO ─── */}
      {inv.has.info && (
        <section id={S.info} className="relative px-5 py-16 scroll-mt-4" style={{ background: WHITE }}>
          <Head kicker={t.info} title={t.infoTitle} />
          <ul className="mx-auto max-w-[420px] space-y-3">
            {inv.info.map((it, i) => (
              <li key={i} {...rv("rise", i * 80)} className="rounded-[22px] px-5 py-4" style={{ background: FOAM }}>
                  <p className="text-[12px] font-extrabold uppercase tracking-[0.14em]" style={{ color: DEEP }}>{it.title}</p>
                  <p className="mt-1 text-[15px] leading-relaxed">{it.text}</p>
              </li>
            ))}
          </ul>
          {inv.tel && (
            <div className="mt-7 text-center">
              <Btn href={inv.tel}>☎ {inv.phone}</Btn>
            </div>
          )}
        </section>
      )}

      {/* ─── RSVP: a water-blue panel ─── */}
      <section id={S.rsvp} className="relative px-3 pt-12 pb-6 scroll-mt-4">
        <div className="rounded-[34px] px-5 py-12" style={{ background: SURFACE, color: INK }}>
          <div className="mb-9 text-center">
            <p style={{ fontFamily: ITALIC, fontStyle: "italic", fontSize: 20, color: DEEP }}>{t.rsvp}</p>
            <h2 style={{ fontFamily: ROMAN, fontSize: 40, lineHeight: 1.05, marginTop: 6 }}>{t.rsvpTitle}</h2>
          </div>
          <div ref={rsvpBox} {...rv("rise")} className="mx-auto max-w-[400px]">
            {rsvp.done ? (
              <div className="rounded-[28px] p-8 text-center" style={{ background: WHITE, color: INK }}>
                <svg aria-hidden viewBox="0 0 24 24" width={48} height={48} fill={DEEP} className="mx-auto block heart-beat"><path d={HEART} /></svg>
                <p className="mt-4" style={{ fontFamily: ROMAN, fontSize: 40, color: DEEP }}>{rsvp.t.thanks}</p>
                <p className="mt-1" style={{ color: MUTED }}>{rsvp.t.received}</p>
                <button type="button" onClick={rsvp.again} className="mt-5 text-[13px] font-bold underline" style={{ color: DEEP }}>{rsvp.t.another}</button>
              </div>
            ) : (
              <>
                <p className="text-center text-[15px]" style={{ color: INK, opacity: 0.8 }}>{t.rsvpHint}</p>
                <input
                  value={rsvp.name}
                  onChange={(e) => rsvp.setName(e.target.value)}
                  placeholder={rsvp.t.namePlaceholder}
                  aria-label={rsvp.t.name}
                  className="mt-6 w-full rounded-full px-6 py-4 text-[16px] font-semibold outline-none"
                  style={{ background: WHITE, color: INK }}
                />
                <p className="mt-7 text-center text-[12px] font-extrabold uppercase tracking-[0.22em]" style={{ color: DEEP }}>{rsvp.t.question}</p>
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
                        className="flex aspect-square flex-col items-center justify-center rounded-2xl px-1.5 text-center transition-colors duration-300"
                        style={{ background: on ? DEEP : "rgba(255,255,255,0.7)", color: on ? WHITE : INK }}
                      >
                          <span className="text-[14px] font-extrabold leading-tight">{o.label}</span>
                          <span className="mt-1 text-[10.5px] font-semibold opacity-80">{o.desc}</span>
                      </button>
                    );
                  })}
                </div>
                {rsvp.error && <p className="mt-3 text-center text-[13px] text-red-700">{rsvp.error}</p>}
                <button
                  type="button"
                  onClick={rsvp.submit}
                  disabled={!rsvp.canSubmit}
                  className="mt-7 w-full rounded-full py-4 text-[14px] font-extrabold uppercase tracking-[0.16em] transition-colors duration-300"
                  style={{ background: canSend ? DEEP : "rgba(255,255,255,0.45)", color: canSend ? WHITE : MUTED }}
                >
                  {rsvp.loading ? rsvp.t.sending : rsvp.t.send}
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ─── WISHES ─── */}
      <section id={S.wishes} className="relative px-5 py-16 scroll-mt-4">
        <Head kicker={t.wishes} title={t.wishesTitle} />
        <div {...rv("rise")} className="mx-auto max-w-[420px] rounded-[24px] px-5 py-4" style={{ background: WHITE, boxShadow: "0 20px 40px -30px rgba(18,50,62,0.45)" }}>
          <input
            value={wishes.name}
            onChange={(e) => wishes.setName(e.target.value)}
            placeholder={wishes.t.namePlaceholder}
            aria-label={wishes.t.name}
            className="w-full bg-transparent py-2.5 text-[16px] font-semibold outline-none"
            style={{ borderBottom: `1px solid ${WATER}` }}
          />
          <textarea
            value={wishes.text}
            onChange={(e) => wishes.setText(e.target.value)}
            placeholder={wishes.t.messagePlaceholder}
            aria-label={wishes.t.message}
            rows={4}
            maxLength={WISH_MAX}
            className="mt-3 block w-full resize-none bg-transparent text-[16px] leading-relaxed outline-none"
          />
        </div>
        <div className="mx-auto mt-3 flex max-w-[420px] items-center justify-between">
          <span className="text-[12px] font-semibold" style={{ color: wishes.error ? "#b91c1c" : MUTED }}>
            {wishes.error || (wishes.sent ? wishes.t.sent : `${wishes.text.length}/${WISH_MAX}`)}
          </span>
          <button type="button" onClick={wishes.submit} disabled={!wishes.canSubmit} className="rounded-full px-6 py-3 text-[12.5px] font-extrabold uppercase tracking-[0.14em] disabled:opacity-40" style={{ background: DEEP, color: WHITE }}>
            {wishes.loading ? wishes.t.sending : wishes.t.send}
          </button>
        </div>

        <div className="mx-auto mt-10 max-w-[420px] space-y-4">
          {wishes.list.length === 0 && <p className="text-center" style={{ fontFamily: ITALIC, fontStyle: "italic", fontSize: 19, color: MUTED }}>{wishes.t.empty}</p>}
          {(showAll ? wishes.list : wishes.list.slice(0, 4)).map((m) => (
            <figure key={m.id} className="rounded-[22px] px-5 py-4" style={{ background: WHITE }}>
              <p className="whitespace-pre-line break-words text-[15.5px] leading-relaxed">{m.message}</p>
              <figcaption className="mt-3 flex items-baseline justify-between gap-3">
                <span className="text-[13px] font-extrabold" style={{ color: DEEP }}>{m.sender_name}</span>
                <span className="text-[11px]" style={{ color: MUTED }}>{wishes.date(m.created_at)}</span>
              </figcaption>
            </figure>
          ))}
          {wishes.list.length > 4 && (
            <button type="button" onClick={() => setShowAll((v) => !v)} className="mx-auto block text-[13px] font-bold underline" style={{ color: DEEP }}>
              {showAll ? wishes.t.less : wishes.t.more(wishes.list.length - 4)}
            </button>
          )}
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="relative rounded-t-[36px] px-6 pt-14 pb-28 text-center" style={{ background: SURFACE }}>
        <p style={{ fontFamily: ITALIC, fontStyle: "italic", fontSize: 20, color: DEEP }}>{t.withLove}</p>
        <p className="mt-1" style={{ fontFamily: ROMAN, fontSize: fitFont(inv.names, "40px", EM.forum), lineHeight: 1.05 }}>{inv.coupleLine}</p>
        <p className="mt-3 text-[15px]" style={{ color: INK, opacity: 0.8 }}>{t.footer}</p>
        <FooterNote
          t={t}
          className="mt-8"
          theme={{ color: INK, muted: INK, accent: DEEP, line: AQUA, font: SANS, display: ROMAN, displayStyle: { color: DEEP, fontSize: 28 }, button: { background: DEEP, color: WHITE } }}
        />
      </footer>

      {view !== null && <Lightbox urls={inv.gallery} index={view} onClose={() => setView(null)} onIndex={setView} closeLabel={t.close} />}
    </div>
  );
}
