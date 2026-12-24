"use client";

/**
 * Riviera — a Mediterranean summer. White walls, cobalt ceramic tiles
 * (generated on canvas), lemon yellow, arched windows and animated sea
 * waves. Forum + Mulish with Spectral italics. RSVP as tile buttons, wishes
 * as postcards with stamps, and a menu-card footer with dotted leaders.
 */
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Wedding } from "@/lib/supabase";
import GoogleMapEmbed from "@/components/GoogleMapEmbed";
import FloatingMusic from "../FloatingMusic";
import Lightbox from "../Lightbox";
import { rv, RevealWords } from "../motion";
import { buildInvite, goTo, pad2, SECTION_IDS as S, type Lang } from "../kit/data";
import { useCountdown, useRsvp, useWishes, WISH_MAX } from "../kit/guests";
import { burstConfetti, CanvasDivider, tileUrl, useTexture } from "../kit/canvas";
import { LangSwitch, PaymentLock } from "../kit/nav";

const WHITE = "#FFFFFF";
const WALL = "#F7F9FD";
const COBALT = "#1F4FA3";
const SKY = "#DCE8F7";
const LEMON = "#F2C94C";
const INK = "#10223F";
const MUTED = "#5B6B85";

const ROMAN = "'Forum', 'Cormorant Garamond', serif";
const SANS = "'Mulish', system-ui, sans-serif";
const ITALIC = "'Spectral', Georgia, serif";
const FONTS =
  "@import url('https://fonts.googleapis.com/css2?family=Forum&family=Mulish:wght@400;500;600;700;800&family=Spectral:ital,wght@1,300;1,400;1,500&display=swap');";

function Head({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="mb-9 text-center">
      <p {...rv("fade")} style={{ fontFamily: ITALIC, fontStyle: "italic", fontSize: 20, color: COBALT }}>
        {kicker}
      </p>
      <RevealWords as="h2" text={title} style={{ fontFamily: ROMAN, fontSize: 40, lineHeight: 1.05, color: INK, marginTop: 6, letterSpacing: "0.02em" }} />
      <div {...rv("zoom")} className="mx-auto mt-4 flex w-16 items-center justify-center gap-1.5">
        <span className="h-1.5 w-1.5 rotate-45" style={{ background: LEMON }} />
        <span className="h-2.5 w-2.5 rotate-45" style={{ background: COBALT }} />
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

export default function Riviera({ wedding, defaultLang = "kk" }: { wedding: Wedding; defaultLang?: Lang }) {
  const [lang, setLang] = useState<Lang>(defaultLang);
  const inv = buildInvite(wedding, lang, "akhbosaga");
  const t = inv.t;
  const tile = useTexture(() => tileUrl(COBALT, WALL, LEMON, 88), []);
  const tileBg: CSSProperties = tile ? { backgroundImage: `url(${tile})`, backgroundSize: "44px 44px" } : { background: SKY };
  const [view, setView] = useState<number | null>(null);
  const rsvpBox = useRef<HTMLDivElement>(null);
  const rsvp = useRsvp(inv.id, inv.lang, inv.kind, () => burstConfetti([COBALT, LEMON, SKY, WHITE], rsvpBox.current));
  const wishes = useWishes(inv.id, inv.lang, inv.kind);
  const [showAll, setShowAll] = useState(false);
  const cd = useCountdown(inv.date?.date);

  const sea = <CanvasDivider kind="waves" colors={[COBALT, "#6E9BD8"]} height={60} />;

  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ background: WALL, color: INK, fontFamily: SANS }}>
      <style dangerouslySetInnerHTML={{ __html: FONTS }} />
      {inv.locked && <PaymentLock text={t.locked} font={ROMAN} />}
      <FloatingMusic src={inv.song} color={WHITE} background={COBALT} />

      {/* ─── HERO ─── */}
      <header id={S.hero} className="relative flex min-h-[100svh] flex-col overflow-hidden">
        <div className="h-10 w-full" style={tileBg} />
        <div className="flex items-center justify-between px-5 pt-4 hero-in">
          <span style={{ fontFamily: ROMAN, fontSize: 22, color: COBALT }}>{inv.initials}</span>
          <LangSwitch lang={lang} onChange={setLang} color={COBALT} activeColor={WHITE} activeBackground={COBALT} border="rgba(31,79,163,0.3)" font={SANS} />
        </div>
        <div className="flex flex-1 flex-col items-center px-6 pt-5">
          <div className="hero-in relative w-[76%] max-w-[300px] rounded-t-full p-2.5" style={{ ...tileBg, ["--d" as string]: "150ms" }}>
            <div className="overflow-hidden rounded-t-full" style={{ background: WHITE, padding: 6 }}>
              {inv.mainPhoto ? (
                <img src={inv.mainPhoto} alt="" className="block aspect-[3/4] w-full rounded-t-full object-cover" />
              ) : (
                <div className="aspect-[3/4] w-full rounded-t-full" style={{ background: SKY }} />
              )}
            </div>
            <span className="absolute -right-3 top-10 flex h-16 w-16 items-center justify-center rounded-full text-center deco-bob" style={{ background: LEMON, color: INK, fontFamily: ROMAN, fontSize: 15, lineHeight: 1.05, boxShadow: "0 8px 18px -8px rgba(0,0,0,0.35)" }}>
              {inv.date ? (
                <>
                  {pad2(inv.date.day)}
                  <br />
                  {pad2(inv.date.month + 1)}
                </>
              ) : (
                "♥"
              )}
            </span>
          </div>
          <p className="mt-7 hero-in" style={{ fontFamily: ITALIC, fontStyle: "italic", fontSize: 20, color: COBALT, ["--d" as string]: "350ms" }}>
            {t.eyebrow}
          </p>
          <h1 className="mt-2 text-center hero-in" style={{ fontFamily: ROMAN, fontSize: "clamp(46px, 13vw, 62px)", lineHeight: 1, letterSpacing: "0.02em", ["--d" as string]: "500ms" }}>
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
            <p className="mt-4 hero-in text-[13px] font-extrabold uppercase tracking-[0.3em]" style={{ color: MUTED, ["--d" as string]: "650ms" }}>
              {inv.dateLong}
            </p>
          )}
          <button type="button" onClick={() => goTo(S.invite)} aria-label={t.scroll} className="mt-6 flex h-11 w-11 items-center justify-center rounded-full scroll-cue" style={{ background: COBALT, color: WHITE }}>
            ↓
          </button>
        </div>
        <div className="mt-6">{sea}</div>
      </header>

      {/* ─── INVITATION ─── */}
      <section id={S.invite} className="relative px-5 py-14 scroll-mt-4" style={{ background: WHITE }}>
        <Head kicker={t.invite} title={inv.kind === "uzatu" ? inv.brideGenitive : inv.coupleLine} />
        <div {...rv("rise")} className="mx-auto max-w-[400px] p-2" style={tileBg}>
          <div className="px-6 py-8 text-center" style={{ background: WHITE }}>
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
      </section>

      {/* ─── DATE ─── */}
      {inv.date && (
        <section id={S.date} className="relative px-5 py-14 scroll-mt-4">
          <Head kicker={t.date} title={t.save} />
          <div {...rv("zoom")} className="mx-auto w-[78%] max-w-[300px] p-3" style={{ ...stamp, background: COBALT }}>
            <div className="flex flex-col items-center py-6 text-center" style={{ border: `1.5px solid rgba(255,255,255,0.6)`, color: WHITE }}>
              <span className="text-[12px] font-extrabold uppercase tracking-[0.3em]">{inv.weekday}</span>
              <span style={{ fontFamily: ROMAN, fontSize: 112, lineHeight: 1 }}>{inv.date.day}</span>
              <span style={{ fontFamily: ITALIC, fontStyle: "italic", fontSize: 24, color: LEMON }}>{inv.month}</span>
              <span className="mt-1 text-[12px] font-bold tracking-[0.3em]">{inv.date.year}{inv.date.time ? ` · ${inv.date.time}` : ""}</span>
            </div>
          </div>
          {cd && cd.state !== "past" && (
            <div {...rv("rise", 100)} className="mt-10">
              <p className="text-center text-[12px] font-extrabold uppercase tracking-[0.24em]" style={{ color: MUTED }}>{cd.state === "today" ? t.today : t.countdown}</p>
              {cd.state === "before" && (
                <div className="mx-auto mt-4 grid max-w-[360px] grid-cols-4 gap-2">
                  {cd.parts.map((v, i) => (
                    <div key={i} className="relative overflow-hidden rounded-xl text-center" style={{ background: WHITE, border: `1.5px solid ${SKY}` }}>
                      <div className="h-2" style={tileBg} />
                      <p className="pt-2" style={{ fontFamily: ROMAN, fontSize: 32, color: COBALT, lineHeight: 1.1 }}>{i ? pad2(v) : v}</p>
                      <p className="pb-2 text-[10px] font-bold uppercase tracking-[0.14em]" style={{ color: MUTED }}>{t.unitsShort[i]}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          {inv.calendar && (
            <div className="mt-8 text-center">
              <Btn href={inv.calendar} external lemon>＋ {t.addToCalendar}</Btn>
            </div>
          )}
        </section>
      )}

      {/* ─── PROGRAM: menu card ─── */}
      {inv.has.program && (
        <section id={S.program} className="relative px-5 py-14 scroll-mt-4" style={{ background: WHITE }}>
          <Head kicker={t.program} title={t.programFull} />
          <div {...rv("rise")} className="mx-auto max-w-[400px] rounded-[28px] px-6 py-7" style={{ border: `1.5px solid ${COBALT}` }}>
            {inv.program.map((p, i) => (
              <div key={i} className="flex items-baseline gap-2 py-2.5">
                <span className="text-[16px] font-bold">{p.title}</span>
                <span className="h-0 flex-1 translate-y-[-4px]" style={{ borderBottom: `2px dotted ${COBALT}` }} />
                <span style={{ fontFamily: ROMAN, fontSize: 22, color: COBALT }}>{p.time || "—"}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {sea}

      {/* ─── VENUE ─── */}
      {inv.has.venue && (
        <section id={S.venue} className="relative px-5 py-14 scroll-mt-4" style={{ background: SKY }}>
          <Head kicker={t.venue} title={inv.venueName ?? t.venueFull} />
          {inv.venuePhoto && (
            <div {...rv("curtain")} className="mx-auto w-[82%] max-w-[340px]">
              <div>
                <img src={inv.venuePhoto} alt="" loading="lazy" className="block aspect-[4/5] w-full rounded-t-full object-cover" style={{ border: `6px solid ${WHITE}` }} />
              </div>
            </div>
          )}
          {inv.venueAddress && <p {...rv("fade")} className="mt-6 text-center text-[16px] font-semibold" style={{ color: INK }}>{inv.venueAddress}</p>}
          <div {...rv("rise")} className="mx-auto mt-5 max-w-[420px] overflow-hidden rounded-[24px]" style={{ border: `4px solid ${WHITE}` }}>
            <GoogleMapEmbed location={wedding.latitude} address={inv.venueAddress} height={210} radius={18} accentColor={COBALT} />
          </div>
          {inv.location.mapsUrl && (
            <div className="mt-7 text-center">
              <Btn href={inv.location.mapsUrl} external>{t.route} →</Btn>
            </div>
          )}
        </section>
      )}

      {/* ─── COUPLE ─── */}
      {inv.has.couple && (
        <section id={S.couple} className="relative px-5 py-14 scroll-mt-4">
          <Head kicker={t.couple} title={inv.coupleLine} />
          {inv.couple.length > 0 && (
            <div className="grid grid-cols-2 gap-4">
              {inv.couple.map((p, i) => (
                <figure key={i} {...rv(i ? "right" : "left")} className="text-center">
                  <div className="rounded-t-full p-1.5" style={tileBg}>
                    {p.photo ? <img src={p.photo} alt={p.name} loading="lazy" className="block aspect-[3/4] w-full rounded-t-full object-cover" /> : <div className="aspect-[3/4] rounded-t-full" style={{ background: SKY }} />}
                  </div>
                  <figcaption className="mt-3">
                    <p style={{ fontFamily: ROMAN, fontSize: 24 }}>{p.name}</p>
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

      {/* ─── GALLERY: arches ─── */}
      {inv.has.gallery && (
        <section id={S.gallery} className="relative px-5 py-14 scroll-mt-4" style={{ background: WHITE }}>
          <Head kicker={t.gallery} title={t.galleryTitle} />
          <div className="grid grid-cols-2 gap-3">
            {inv.gallery.map((src, i) => (
              <button key={i} type="button" onClick={() => setView(i)} {...rv("zoom", (i % 2) * 100)} className={`block overflow-hidden ${i % 2 ? "mt-8 rounded-b-full rounded-t-[18px]" : "rounded-t-full rounded-b-[18px]"}`}>
                <img src={src} alt="" loading="lazy" className="block aspect-[3/4] w-full object-cover" />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* ─── INFO ─── */}
      {inv.has.info && (
        <section id={S.info} className="relative px-5 py-14 scroll-mt-4">
          <Head kicker={t.info} title={t.infoTitle} />
          <ul className="mx-auto max-w-[420px] space-y-3">
            {inv.info.map((it, i) => (
              <li key={i} {...rv("rise", i * 80)} className="flex gap-4 rounded-2xl p-4" style={{ background: WHITE, border: `1.5px solid ${SKY}` }}>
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

      {sea}

      {/* ─── RSVP: tiles ─── */}
      <section id={S.rsvp} className="relative px-5 py-14 scroll-mt-4" style={{ background: COBALT, color: WHITE }}>
        <div className="mb-9 text-center">
          <p style={{ fontFamily: ITALIC, fontStyle: "italic", fontSize: 20, color: LEMON }}>{t.rsvp}</p>
          <h2 style={{ fontFamily: ROMAN, fontSize: 40, lineHeight: 1.05, marginTop: 6 }}>{t.rsvpTitle}</h2>
        </div>
        <div ref={rsvpBox} {...rv("rise")} className="mx-auto max-w-[400px]">
          {rsvp.done ? (
            <div className="rounded-[28px] p-8 text-center" style={{ background: WHITE, color: INK }}>
              <div className="mx-auto h-16 w-16 rounded-xl" style={tileBg} />
              <p className="mt-4" style={{ fontFamily: ROMAN, fontSize: 40, color: COBALT }}>{rsvp.t.thanks}</p>
              <p className="mt-1" style={{ color: MUTED }}>{rsvp.t.received}</p>
              <button type="button" onClick={rsvp.again} className="mt-5 text-[13px] font-bold underline" style={{ color: COBALT }}>{rsvp.t.another}</button>
            </div>
          ) : (
            <>
              <p className="text-center text-[15px]" style={{ color: "rgba(255,255,255,0.75)" }}>{t.rsvpHint}</p>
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
                className="mt-7 w-full rounded-full py-4 text-[14px] font-extrabold uppercase tracking-[0.16em] transition disabled:opacity-40"
                style={{ background: LEMON, color: INK }}
              >
                {rsvp.loading ? rsvp.t.sending : rsvp.t.send}
              </button>
            </>
          )}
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

      {/* ─── FOOTER: menu card ─── */}
      <footer className="relative pb-24">
        {sea}
        <div className="px-6 pt-10 pb-4 text-center" style={{ background: COBALT, color: WHITE }}>
          <p style={{ fontFamily: ITALIC, fontStyle: "italic", fontSize: 20, color: LEMON }}>{t.withLove}</p>
          <p className="mt-1" style={{ fontFamily: ROMAN, fontSize: 40, lineHeight: 1.05 }}>{inv.coupleLine}</p>
          <p className="mt-2 text-[14px]" style={{ color: "rgba(255,255,255,0.8)" }}>{t.footer}</p>
          <nav aria-label={t.menu} className="mx-auto mt-8 max-w-[360px] rounded-[24px] px-6 py-5 text-left" style={{ background: WHITE, color: INK }}>
            <p className="text-center" style={{ fontFamily: ROMAN, fontSize: 24, color: COBALT }}>{t.menu}</p>
            {inv.sections.map((s, i) => (
              <button key={s.id} type="button" onClick={() => goTo(s.id)} className="flex w-full items-baseline gap-2 py-1.5 text-left">
                <span className="text-[14.5px] font-bold">{s.label}</span>
                <span className="h-0 flex-1 translate-y-[-4px]" style={{ borderBottom: `2px dotted ${SKY}` }} />
                <span style={{ fontFamily: ROMAN, fontSize: 18, color: COBALT }}>{pad2(i + 1)}</span>
              </button>
            ))}
            <button type="button" onClick={() => goTo(S.hero)} className="mt-3 block w-full text-center text-[12px] font-extrabold uppercase tracking-[0.18em]" style={{ color: COBALT }}>
              ↑ {t.toTop}
            </button>
          </nav>
        </div>
        <div className="h-10 w-full" style={tileBg} />
      </footer>

      {view !== null && <Lightbox urls={inv.gallery} index={view} onClose={() => setView(null)} onIndex={setView} closeLabel={t.close} />}
    </div>
  );
}
