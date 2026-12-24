"use client";

/**
 * Sunset — warm 70s retro. Cream, sun orange, terracotta, mustard and
 * blush; rotating sun rays and rainbow arches on canvas, stripe bands,
 * arch-shaped photos. Yeseva One with Rubik and a Pacifico accent. RSVP as
 * round stickers, wishes as tickets, and a pill-button footer menu.
 */
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Wedding } from "@/lib/supabase";
import GoogleMapEmbed from "@/components/GoogleMapEmbed";
import FloatingMusic from "../FloatingMusic";
import Lightbox from "../Lightbox";
import { rv } from "../motion";
import { buildInvite, goTo, pad2, SECTION_IDS as S, type Lang } from "../kit/data";
import { useCountdown, useRsvp, useWishes, WISH_MAX } from "../kit/guests";
import { burstConfetti, CanvasDivider, CanvasFx } from "../kit/canvas";
import { LangSwitch, PaymentLock } from "../kit/nav";

const CREAM = "#FFF3E2";
const SUN = "#F28C38";
const TERRA = "#C8553D";
const MUSTARD = "#F2B134";
const PINK = "#F6B8A8";
const BROWN = "#4A2C21";
const MUTED = "#8A6A58";
const STRIPES = [TERRA, SUN, MUSTARD, PINK];

const DISPLAY = "'Yeseva One', Georgia, serif";
const SANS = "'Rubik', system-ui, sans-serif";
const SCRIPT = "'Pacifico', cursive";
const FONTS =
  "@import url('https://fonts.googleapis.com/css2?family=Yeseva+One&family=Rubik:wght@400;500;600;700;800&family=Pacifico&display=swap');";

const retroText: CSSProperties = { textShadow: `3px 3px 0 ${MUSTARD}, 6px 6px 0 ${TERRA}` };

function Stripes({ height = 10 }: { height?: number }) {
  return (
    <div aria-hidden>
      {STRIPES.map((c) => (
        <div key={c} style={{ height, background: c }} />
      ))}
    </div>
  );
}

function Head({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="mb-9 text-center">
      <p {...rv("fade")} style={{ fontFamily: SCRIPT, fontSize: 22, color: TERRA }}>
        {kicker}
      </p>
      <h2 {...rv("zoom")} style={{ fontFamily: DISPLAY, fontSize: 40, lineHeight: 1.05, color: BROWN, marginTop: 4 }}>
        {title}
      </h2>
    </div>
  );
}

function Chunky({ href, children, external, bg = TERRA }: { href: string; children: ReactNode; external?: boolean; bg?: string }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-[14px] font-bold transition-transform active:translate-x-[3px] active:translate-y-[3px]"
      style={{ background: bg, color: CREAM, boxShadow: `4px 4px 0 ${BROWN}`, border: `2px solid ${BROWN}` }}
    >
      {children}
    </a>
  );
}

/** Ticket notches on both sides. */
const ticket: CSSProperties = {
  WebkitMask: "radial-gradient(circle 11px at 0 50%, transparent 98%, #000) left / 51% 100% no-repeat, radial-gradient(circle 11px at 100% 50%, transparent 98%, #000) right / 51% 100% no-repeat",
  mask: "radial-gradient(circle 11px at 0 50%, transparent 98%, #000) left / 51% 100% no-repeat, radial-gradient(circle 11px at 100% 50%, transparent 98%, #000) right / 51% 100% no-repeat",
};

export default function Sunset({ wedding, defaultLang = "kk" }: { wedding: Wedding; defaultLang?: Lang }) {
  const [lang, setLang] = useState<Lang>(defaultLang);
  const inv = buildInvite(wedding, lang, "jasjubailar");
  const t = inv.t;
  const [view, setView] = useState<number | null>(null);
  const rsvpBox = useRef<HTMLDivElement>(null);
  const rsvp = useRsvp(inv.id, inv.lang, inv.kind, () => burstConfetti(STRIPES, rsvpBox.current));
  const wishes = useWishes(inv.id, inv.lang, inv.kind);
  const cd = useCountdown(inv.date?.date);
  const arches = <CanvasDivider kind="arches" colors={STRIPES} height={74} />;

  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ background: CREAM, color: BROWN, fontFamily: SANS }}>
      <style dangerouslySetInnerHTML={{ __html: FONTS }} />
      {inv.locked && <PaymentLock text={t.locked} font={DISPLAY} />}
      <FloatingMusic src={inv.song} color={CREAM} background={TERRA} />

      {/* ─── HERO ─── */}
      <header id={S.hero} className="relative flex min-h-[100svh] flex-col overflow-hidden px-6 pt-5">
        <CanvasFx kind="rays" colors={[SUN, MUSTARD, PINK]} />
        <div className="relative flex items-center justify-between hero-in">
          <span className="rounded-full px-3 py-1.5 text-[14px] font-extrabold" style={{ background: BROWN, color: CREAM }}>{inv.initials}</span>
          <LangSwitch lang={lang} onChange={setLang} color={BROWN} activeColor={CREAM} activeBackground={TERRA} border={BROWN} font={SANS} />
        </div>
        <div className="relative mt-6 flex flex-1 flex-col items-center">
          <div className="hero-in relative w-[72%] max-w-[290px]" style={{ ["--d" as string]: "150ms" }}>
            <div className="rounded-t-full p-2.5" style={{ background: TERRA }}>
              <div className="rounded-t-full p-2.5" style={{ background: SUN }}>
                <div className="rounded-t-full p-2.5" style={{ background: MUSTARD }}>
                  <div className="overflow-hidden rounded-t-full" style={{ background: PINK }}>
                    {inv.mainPhoto ? <img src={inv.mainPhoto} alt="" className="block aspect-[3/4] w-full object-cover" /> : <div className="aspect-[3/4]" />}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <p className="relative mt-6 hero-in" style={{ fontFamily: SCRIPT, fontSize: 26, color: TERRA, ["--d" as string]: "300ms" }}>{t.eyebrow}</p>
          <h1 className="relative mt-1 text-center hero-in" style={{ fontFamily: DISPLAY, fontSize: "clamp(44px, 13vw, 60px)", lineHeight: 1, color: CREAM, WebkitTextStroke: `1.5px ${BROWN}`, ...retroText, ["--d" as string]: "450ms" }}>
            {inv.names[0]}
            {inv.names[1] && (
              <>
                <span className="block" style={{ fontFamily: SCRIPT, fontSize: 30, color: TERRA, WebkitTextStroke: "0", textShadow: "none", margin: "4px 0" }}>&amp;</span>
                {inv.names[1]}
              </>
            )}
          </h1>
          {inv.date && (
            <p className="relative mt-6 rounded-full px-5 py-2 text-[14px] font-extrabold tracking-[0.14em] hero-in" style={{ background: BROWN, color: MUSTARD, ["--d" as string]: "600ms" }}>
              {inv.dots.replace(/ · /g, ".")}
              {inv.date.time ? ` · ${inv.date.time}` : ""}
            </p>
          )}
          <button type="button" onClick={() => goTo(S.invite)} aria-label={t.scroll} className="relative mt-6 mb-8 flex h-12 w-12 items-center justify-center rounded-full text-xl scroll-cue" style={{ background: MUSTARD, border: `2px solid ${BROWN}` }}>
            ↓
          </button>
        </div>
      </header>
      <Stripes />

      {/* ─── INVITATION ─── */}
      <section id={S.invite} className="relative px-5 py-14 scroll-mt-4">
        <Head kicker={t.invite} title={inv.kind === "uzatu" ? inv.brideGenitive : inv.coupleLine} />
        <div {...rv("rise")} className="mx-auto max-w-[400px] overflow-hidden rounded-[32px]" style={{ background: "#FFFAF1", border: `2px solid ${BROWN}`, boxShadow: `6px 6px 0 ${TERRA}` }}>
          <Stripes height={6} />
          <div className="px-6 py-8 text-center">
            {inv.invitation.split("\n").map((line, i) => (
              <p key={i} className={i ? "mt-3" : ""} style={{ fontSize: i ? 15.5 : 17, lineHeight: 1.7, fontWeight: i ? 400 : 700, color: i ? MUTED : BROWN }}>
                {line}
              </p>
            ))}
            {inv.organizer && (
              <p className="mt-6" style={{ fontFamily: SCRIPT, fontSize: 22, color: TERRA }}>
                {t.hosts}: {inv.organizer}
              </p>
            )}
          </div>
        </div>
      </section>

      {arches}

      {/* ─── DATE ─── */}
      {inv.date && (
        <section id={S.date} className="relative px-5 py-14 scroll-mt-4" style={{ background: "#FFE9CC" }}>
          <Head kicker={t.date} title={t.save} />
          <div {...rv("zoom")} className="relative mx-auto flex h-64 w-64 items-center justify-center">
            <span
              className="absolute inset-0 deco-spin"
              style={{ background: `repeating-conic-gradient(${SUN} 0 10deg, ${MUSTARD} 10deg 20deg)`, borderRadius: "50%", animationDuration: "60s", WebkitMask: "radial-gradient(circle, #000 62%, transparent 63%)" }}
            />
            <div className="relative flex h-44 w-44 flex-col items-center justify-center rounded-full" style={{ background: CREAM, border: `3px solid ${BROWN}` }}>
              <span className="text-[12px] font-extrabold uppercase tracking-[0.22em]" style={{ color: TERRA }}>{inv.month}</span>
              <span style={{ fontFamily: DISPLAY, fontSize: 78, lineHeight: 1 }}>{inv.date.day}</span>
              <span className="text-[12px] font-bold capitalize" style={{ color: MUTED }}>{inv.weekday} · {inv.date.year}</span>
            </div>
          </div>
          {inv.date.time && (
            <p className="mt-6 text-center" style={{ fontFamily: SCRIPT, fontSize: 26, color: TERRA }}>
              {t.startsAt}: {inv.date.time}
            </p>
          )}
          {cd && cd.state !== "past" && (
            <div {...rv("rise", 100)} className="mt-8 text-center">
              <p className="text-[12px] font-extrabold uppercase tracking-[0.2em]" style={{ color: MUTED }}>{cd.state === "today" ? t.today : t.countdown}</p>
              {cd.state === "before" && (
                <div className="mx-auto mt-4 grid max-w-[360px] grid-cols-4 gap-2">
                  {cd.parts.map((v, i) => (
                    <div key={i} className="rounded-full py-4" style={{ background: STRIPES[i], border: `2px solid ${BROWN}`, color: i === 3 ? BROWN : CREAM }}>
                      <p style={{ fontFamily: DISPLAY, fontSize: 28, lineHeight: 1 }}>{i ? pad2(v) : v}</p>
                      <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.1em]">{t.unitsShort[i]}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          {inv.calendar && (
            <div className="mt-8 text-center">
              <Chunky href={inv.calendar} external bg={SUN}>☀ {t.addToCalendar}</Chunky>
            </div>
          )}
        </section>
      )}

      {/* ─── PROGRAM ─── */}
      {inv.has.program && (
        <section id={S.program} className="relative px-5 py-14 scroll-mt-4">
          <Head kicker={t.program} title={t.programFull} />
          <div className="mx-auto max-w-[400px] space-y-3">
            {inv.program.map((p, i) => (
              <div key={i} {...rv(i % 2 ? "right" : "left", i * 60)} className={`flex items-center gap-4 rounded-full py-2 pl-2 pr-5 ${i % 2 ? "ml-6" : "mr-6"}`} style={{ background: STRIPES[i % 4], border: `2px solid ${BROWN}`, color: i % 4 === 3 || i % 4 === 2 ? BROWN : CREAM }}>
                <span className="flex h-14 w-20 shrink-0 items-center justify-center rounded-full" style={{ background: CREAM, color: BROWN, fontFamily: DISPLAY, fontSize: 20 }}>{p.time || "☀"}</span>
                <span className="text-[16px] font-bold">{p.title}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <Stripes />

      {/* ─── VENUE ─── */}
      {inv.has.venue && (
        <section id={S.venue} className="relative px-5 py-14 scroll-mt-4">
          <Head kicker={t.venue} title={inv.venueName ?? t.venueFull} />
          {inv.venuePhoto && (
            <div {...rv("curtain")} className="mx-auto w-[80%] max-w-[330px]">
              <div>
                <img src={inv.venuePhoto} alt="" loading="lazy" className="block aspect-[4/5] w-full rounded-t-full object-cover" style={{ border: `3px solid ${BROWN}`, boxShadow: `6px 6px 0 ${MUSTARD}` }} />
              </div>
            </div>
          )}
          {inv.venueAddress && <p {...rv("fade")} className="mt-7 text-center text-[16px] font-semibold">{inv.venueAddress}</p>}
          <div {...rv("rise")} className="mx-auto mt-5 max-w-[420px] overflow-hidden rounded-[28px]" style={{ border: `2px solid ${BROWN}`, boxShadow: `5px 5px 0 ${TERRA}` }}>
            <GoogleMapEmbed location={wedding.latitude} address={inv.venueAddress} height={210} radius={26} accentColor={TERRA} />
          </div>
          {inv.location.mapsUrl && (
            <div className="mt-8 text-center">
              <Chunky href={inv.location.mapsUrl} external>{t.route} →</Chunky>
            </div>
          )}
        </section>
      )}

      {/* ─── COUPLE ─── */}
      {inv.has.couple && (
        <section id={S.couple} className="relative px-5 py-14 scroll-mt-4" style={{ background: "#FFE9CC" }}>
          <Head kicker={t.couple} title={inv.coupleLine} />
          {inv.couple.length > 0 && (
            <div className="grid grid-cols-2 gap-4">
              {inv.couple.map((p, i) => (
                <figure key={i} {...rv(i ? "right" : "left")} className="text-center">
                  <div className="rounded-t-full p-2" style={{ background: STRIPES[i ? 2 : 0], border: `2px solid ${BROWN}` }}>
                    {p.photo ? <img src={p.photo} alt={p.name} loading="lazy" className="block aspect-[3/4] w-full rounded-t-full object-cover" /> : <div className="aspect-[3/4] rounded-t-full" style={{ background: CREAM }} />}
                  </div>
                  <figcaption className="mt-3">
                    <p style={{ fontFamily: SCRIPT, fontSize: 24, color: TERRA }}>{p.name}</p>
                    {p.link && (
                      <a href={p.link} target="_blank" rel="noopener noreferrer" className="text-[12.5px] font-bold">
                        {p.handle}
                      </a>
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
          {inv.poem && (
            <blockquote {...rv("zoom")} className="mx-auto mt-10 max-w-[340px] rounded-[28px] px-6 py-6 text-center" style={{ background: CREAM, border: `2px solid ${BROWN}`, fontFamily: DISPLAY, fontSize: 20, lineHeight: 1.45 }}>
              {inv.poem.split("\n").map((l, i) => (
                <span key={i} className="block">{l}</span>
              ))}
            </blockquote>
          )}
        </section>
      )}

      {/* ─── GALLERY ─── */}
      {inv.has.gallery && (
        <section id={S.gallery} className="relative px-5 py-14 scroll-mt-4">
          <Head kicker={t.gallery} title={t.galleryTitle} />
          <div className="grid grid-cols-2 gap-3">
            {inv.gallery.map((src, i) => (
              <button key={i} type="button" onClick={() => setView(i)} {...rv("zoom", (i % 2) * 100)} className="block overflow-hidden rounded-[28px]" style={{ border: `2px solid ${BROWN}`, boxShadow: `4px 4px 0 ${STRIPES[i % 4]}` }}>
                <img src={src} alt="" loading="lazy" className={`block w-full object-cover ${i % 3 === 0 ? "aspect-[3/4]" : "aspect-square"}`} />
              </button>
            ))}
          </div>
        </section>
      )}

      {arches}

      {/* ─── INFO ─── */}
      {inv.has.info && (
        <section id={S.info} className="relative px-5 py-14 scroll-mt-4">
          <Head kicker={t.info} title={t.infoTitle} />
          <div className="mx-auto max-w-[420px] space-y-3">
            {inv.info.map((it, i) => (
              <div key={i} {...rv("rise", i * 70)} className="rounded-[26px] px-5 py-4" style={{ background: "#FFFAF1", border: `2px solid ${BROWN}`, boxShadow: `4px 4px 0 ${STRIPES[i % 4]}` }}>
                <p className="text-[12px] font-extrabold uppercase tracking-[0.16em]" style={{ color: TERRA }}>☀ {it.title}</p>
                <p className="mt-1 text-[15.5px] leading-relaxed">{it.text}</p>
              </div>
            ))}
          </div>
          {inv.tel && (
            <div className="mt-8 text-center">
              <Chunky href={inv.tel} bg={MUSTARD}>
                <span style={{ color: BROWN }}>☎ {inv.phone}</span>
              </Chunky>
            </div>
          )}
        </section>
      )}

      {/* ─── RSVP: stickers ─── */}
      <section id={S.rsvp} className="relative overflow-hidden px-5 py-14 scroll-mt-4" style={{ background: TERRA, color: CREAM }}>
        <div className="mb-9 text-center">
          <p style={{ fontFamily: SCRIPT, fontSize: 22, color: MUSTARD }}>{t.rsvp}</p>
          <h2 style={{ fontFamily: DISPLAY, fontSize: 40, lineHeight: 1.05, marginTop: 4 }}>{t.rsvpTitle}</h2>
        </div>
        <div ref={rsvpBox} {...rv("rise")} className="mx-auto max-w-[400px]">
          {rsvp.done ? (
            <div className="rounded-[32px] p-8 text-center" style={{ background: CREAM, color: BROWN, border: `2px solid ${BROWN}`, boxShadow: `6px 6px 0 ${MUSTARD}` }}>
              <p style={{ fontFamily: DISPLAY, fontSize: 46 }}>{rsvp.t.thanks}</p>
              <p className="mt-1">{rsvp.t.received}</p>
              <button type="button" onClick={rsvp.again} className="mt-5 text-[13px] font-bold underline" style={{ color: TERRA }}>{rsvp.t.another}</button>
            </div>
          ) : (
            <>
              <p className="text-center text-[15px]" style={{ color: "rgba(255,243,226,0.85)" }}>{t.rsvpHint}</p>
              <input
                value={rsvp.name}
                onChange={(e) => rsvp.setName(e.target.value)}
                placeholder={rsvp.t.namePlaceholder}
                aria-label={rsvp.t.name}
                className="mt-6 w-full rounded-full px-6 py-4 text-[16px] font-semibold outline-none"
                style={{ background: CREAM, color: BROWN, border: `2px solid ${BROWN}` }}
              />
              <p className="mt-7 text-center text-[12px] font-extrabold uppercase tracking-[0.2em]" style={{ color: MUSTARD }}>{rsvp.t.question}</p>
              <div role="radiogroup" className="mt-4 flex justify-center gap-3">
                {rsvp.t.options.map((o, i) => {
                  const on = rsvp.status === o.value;
                  return (
                    <button
                      key={o.value}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => rsvp.setStatus(o.value)}
                      className="relative flex h-[100px] w-[100px] flex-col items-center justify-center rounded-full px-2 text-center transition-transform duration-300"
                      style={{
                        background: [MUSTARD, PINK, CREAM][i],
                        color: BROWN,
                        border: `2px solid ${BROWN}`,
                        boxShadow: on ? `0 0 0 4px ${CREAM}, 4px 6px 0 4px ${BROWN}` : `3px 3px 0 ${BROWN}`,
                        transform: on ? "rotate(-8deg) scale(1.08)" : `rotate(${[4, -3, 5][i]}deg)`,
                      }}
                    >
                      <span className="text-[13.5px] font-extrabold leading-tight">{o.label}</span>
                      {on && <span className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full text-[14px] font-black" style={{ background: BROWN, color: MUSTARD }}>✓</span>}
                    </button>
                  );
                })}
              </div>
              {rsvp.error && <p className="mt-3 text-center text-[13px] text-amber-100">{rsvp.error}</p>}
              <button
                type="button"
                onClick={rsvp.submit}
                disabled={!rsvp.canSubmit}
                className="mt-9 w-full rounded-full py-4 text-[16px] font-extrabold transition active:translate-x-[3px] active:translate-y-[3px] disabled:opacity-45"
                style={{ background: MUSTARD, color: BROWN, border: `2px solid ${BROWN}`, boxShadow: `5px 5px 0 ${BROWN}` }}
              >
                {rsvp.loading ? rsvp.t.sending : `${rsvp.t.send} ☀`}
              </button>
            </>
          )}
        </div>
      </section>
      <Stripes />

      {/* ─── WISHES: tickets ─── */}
      <section id={S.wishes} className="relative py-14 scroll-mt-4">
        <div className="px-5">
          <Head kicker={t.wishes} title={t.wishesTitle} />
        </div>
        {wishes.list.length > 0 ? (
          <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-3" style={{ scrollbarWidth: "none" }}>
            {wishes.list.map((m, i) => (
              <figure key={m.id} className="w-[78%] shrink-0 snap-center" style={{ ...ticket, background: STRIPES[i % 4], color: i % 4 > 1 ? BROWN : CREAM }}>
                <div className="flex items-center justify-between px-7 pt-4 text-[11px] font-extrabold uppercase tracking-[0.2em]">
                  <span>{t.wishes} № {pad2(wishes.list.length - i)}</span>
                  <span>{wishes.date(m.created_at)}</span>
                </div>
                <div className="mx-7 my-3 border-t-2 border-dashed" style={{ borderColor: "rgba(74,44,33,0.35)" }} />
                <p className="min-h-[84px] whitespace-pre-line break-words px-7 text-[15px] leading-relaxed">{m.message}</p>
                <figcaption className="px-7 pt-2 pb-5" style={{ fontFamily: SCRIPT, fontSize: 21 }}>— {m.sender_name}</figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <p className="px-5 text-center" style={{ fontFamily: SCRIPT, fontSize: 22, color: MUTED }}>{wishes.t.empty}</p>
        )}
        <div {...rv("rise")} className="mx-5 mt-8 overflow-hidden rounded-[28px]" style={{ background: "#FFFAF1", border: `2px solid ${BROWN}`, boxShadow: `6px 6px 0 ${SUN}` }}>
          <Stripes height={5} />
          <div className="p-5">
            <input
              value={wishes.name}
              onChange={(e) => wishes.setName(e.target.value)}
              placeholder={wishes.t.namePlaceholder}
              aria-label={wishes.t.name}
              className="w-full rounded-full px-4 py-3 text-[15px] font-semibold outline-none"
              style={{ background: CREAM, border: `2px solid ${BROWN}` }}
            />
            <textarea
              value={wishes.text}
              onChange={(e) => wishes.setText(e.target.value)}
              placeholder={wishes.t.messagePlaceholder}
              aria-label={wishes.t.message}
              rows={3}
              maxLength={WISH_MAX}
              className="mt-3 w-full resize-none rounded-[20px] px-4 py-3 text-[15px] outline-none"
              style={{ background: CREAM, border: `2px solid ${BROWN}` }}
            />
            <div className="mt-3 flex items-center justify-between">
              <span className="text-[12px] font-semibold" style={{ color: wishes.error ? "#b91c1c" : TERRA }}>
                {wishes.error || (wishes.sent ? wishes.t.sent : `${wishes.text.length}/${WISH_MAX}`)}
              </span>
              <button type="button" onClick={wishes.submit} disabled={!wishes.canSubmit} className="rounded-full px-6 py-3 text-[14px] font-extrabold disabled:opacity-45" style={{ background: TERRA, color: CREAM, border: `2px solid ${BROWN}`, boxShadow: `3px 3px 0 ${BROWN}` }}>
                {wishes.loading ? wishes.t.sending : wishes.t.send}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ─── FOOTER: pill menu ─── */}
      <footer className="relative overflow-hidden px-6 pt-14 pb-28 text-center" style={{ background: BROWN, color: CREAM }}>
        <CanvasFx kind="rays" colors={[SUN, MUSTARD]} />
        <div className="relative">
          <p style={{ fontFamily: SCRIPT, fontSize: 24, color: MUSTARD }}>{t.withLove}</p>
          <p className="mt-2" style={{ fontFamily: DISPLAY, fontSize: 42, lineHeight: 1.05 }}>{t.footer}</p>
          <p className="mt-3 text-[14px] font-semibold" style={{ color: PINK }}>{inv.coupleLine}</p>
          <nav aria-label={t.menu} className="mt-9">
            <p className="text-[12px] font-extrabold uppercase tracking-[0.24em]" style={{ color: MUSTARD }}>{t.menu}</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {inv.sections.map((s, i) => (
                <button key={s.id} type="button" onClick={() => goTo(s.id)} className="rounded-full px-4 py-2.5 text-[13px] font-bold" style={{ background: STRIPES[i % 4], color: i % 4 > 1 ? BROWN : CREAM, border: `2px solid ${CREAM}` }}>
                  {s.label}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => goTo(S.hero)} className="mt-6 text-[12px] font-extrabold uppercase tracking-[0.2em]" style={{ color: MUSTARD }}>
              ↑ {t.toTop}
            </button>
          </nav>
        </div>
      </footer>

      {view !== null && <Lightbox urls={inv.gallery} index={view} onClose={() => setView(null)} onIndex={setView} closeLabel={t.close} />}
    </div>
  );
}
