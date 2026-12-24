"use client";

/**
 * Сәукеле — қыз ұзату, regal. Deep burgundy velvet with gold: falling gold
 * dust (canvas), a ram-horn (қошқар мүйіз) ornament drawn between sections,
 * a saukele-shaped (tall pointed arch) photo frame. Philosopher with Fira
 * Sans, Kazakh only. RSVP as a gold segmented control, wishes as a бата
 * scroll, and an ornament-framed menu grid in the footer.
 */
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Wedding } from "@/lib/supabase";
import GoogleMapEmbed from "@/components/GoogleMapEmbed";
import FloatingMusic from "../FloatingMusic";
import Lightbox from "../Lightbox";
import { rv, RevealWords } from "../motion";
import { buildInvite, goTo, pad2, SECTION_IDS as S } from "../kit/data";
import { useCountdown, useRsvp, useWishes, WISH_MAX } from "../kit/guests";
import { burstConfetti, CanvasDivider, CanvasFx, grainUrl, useTexture } from "../kit/canvas";
import { PaymentLock, useScrolledPast } from "../kit/nav";

const WINE = "#5C1526";
const DEEP = "#2A0710";
const GOLD = "#D4A64A";
const GOLD_LIGHT = "#F1D58F";
const CREAM = "#F7EBD3";
const MUTED = "rgba(247,235,211,0.68)";
const LINE = "rgba(212,166,74,0.35)";

const SERIF = "'Philosopher', Georgia, serif";
const SANS = "'Fira Sans', system-ui, sans-serif";
const FONTS = "@import url('https://fonts.googleapis.com/css2?family=Philosopher:ital,wght@0,400;0,700;1,400&family=Fira+Sans:wght@300;400;500;600&display=swap');";

/** Tall pointed arch, like the top of a сәукеле. */
const SAUKELE = "polygon(50% 0%, 64% 9%, 76% 22%, 86% 38%, 100% 52%, 100% 100%, 0% 100%, 0% 52%, 14% 38%, 24% 22%, 36% 9%)";
const goldText: CSSProperties = {
  background: `linear-gradient(180deg, ${GOLD_LIGHT} 0%, ${GOLD} 55%, #A87A28 100%)`,
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
};
const caps: CSSProperties = { fontFamily: SANS, fontSize: 11, fontWeight: 500, letterSpacing: "0.32em", textTransform: "uppercase" };

function Diamond({ size = 8 }: { size?: number }) {
  return <span aria-hidden className="inline-block rotate-45" style={{ width: size, height: size, background: GOLD }} />;
}

function Head({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="mb-10 text-center">
      <p {...rv("fade")} className="flex items-center justify-center gap-3" style={{ ...caps, color: GOLD }}>
        <Diamond size={6} /> {kicker} <Diamond size={6} />
      </p>
      <RevealWords as="h2" text={title} style={{ ...goldText, fontFamily: SERIF, fontWeight: 700, fontSize: 38, lineHeight: 1.12, marginTop: 12 }} />
    </div>
  );
}

/** Gold double frame with corner diamonds. */
function Frame({ children, className = "", style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={`relative p-1.5 ${className}`} style={{ border: `1px solid ${GOLD}`, ...style }}>
      <div className="relative h-full" style={{ border: `1px solid ${LINE}` }}>
        {children}
      </div>
      {["-left-[5px] -top-[5px]", "-right-[5px] -top-[5px]", "-left-[5px] -bottom-[5px]", "-right-[5px] -bottom-[5px]"].map((p) => (
        <span key={p} aria-hidden className={`absolute h-2.5 w-2.5 rotate-45 ${p}`} style={{ background: GOLD }} />
      ))}
    </div>
  );
}

function GoldButton({ href, children, external }: { href: string; children: ReactNode; external?: boolean }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="inline-flex items-center justify-center gap-2 px-7 py-3.5 transition-opacity active:opacity-80"
      style={{ ...caps, fontSize: 11.5, color: DEEP, background: `linear-gradient(180deg, ${GOLD_LIGHT}, ${GOLD})`, boxShadow: "0 10px 26px -12px rgba(212,166,74,0.9)" }}
    >
      {children}
    </a>
  );
}

export default function Saukele({ wedding }: { wedding: Wedding; defaultLang?: "kk" | "mn" }) {
  const inv = buildInvite(wedding, "kk", "akhbosaga");
  const t = inv.t;
  const [view, setView] = useState<number | null>(null);
  const rsvpBox = useRef<HTMLDivElement>(null);
  const rsvp = useRsvp(inv.id, inv.lang, inv.kind, () => burstConfetti([GOLD, GOLD_LIGHT, CREAM, "#B33A50"], rsvpBox.current));
  const wishes = useWishes(inv.id, inv.lang, inv.kind);
  const [showAll, setShowAll] = useState(false);
  const cd = useCountdown(inv.date?.date);
  const grain = useTexture(() => grainUrl(0.09, "#000000"), []);
  const scrolled = useScrolledPast();
  const [menu, setMenu] = useState(false);
  const ornament = <CanvasDivider kind="ornament" colors={[GOLD, GOLD_LIGHT]} height={84} />;
  const headline = inv.kind === "uzatu" ? inv.brideGenitive : inv.coupleLine;
  const jump = (id: string) => {
    setMenu(false);
    goTo(id);
  };

  return (
    <div
      className="relative min-h-screen overflow-x-hidden"
      style={{ background: `radial-gradient(ellipse at 50% 0%, ${WINE} 0%, #44101D 45%, ${DEEP} 100%)`, color: CREAM, fontFamily: SANS }}
    >
      <style dangerouslySetInnerHTML={{ __html: FONTS }} />
      {grain && <div aria-hidden className="pointer-events-none fixed inset-0 z-0 mix-blend-overlay" style={{ backgroundImage: `url(${grain})` }} />}
      {inv.locked && <PaymentLock text={t.locked} font={SERIF} />}
      <FloatingMusic src={inv.song} color={DEEP} background={GOLD} />

      {/* ─── Menu button + sheet (after the hero) ─── */}
      <button
        type="button"
        onClick={() => setMenu(true)}
        aria-label={t.menu}
        className="fixed top-4 z-40 flex h-11 w-11 items-center justify-center transition-all duration-500"
        style={{ right: "max(16px, calc(50vw - 240px + 16px))", background: "rgba(42,7,16,0.8)", border: `1px solid ${GOLD}`, color: GOLD, opacity: scrolled ? 1 : 0, pointerEvents: scrolled ? "auto" : "none", transform: `rotate(45deg) scale(${scrolled ? 1 : 0.6})` }}
      >
        <span className="-rotate-45 text-[15px]">☰</span>
      </button>
      {menu && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-8" style={{ background: "rgba(20,3,8,0.92)", backdropFilter: "blur(6px)" }} onClick={() => setMenu(false)}>
          <nav aria-label={t.menu} className="w-full max-w-[340px] text-center hero-in" onClick={(e) => e.stopPropagation()}>
            <p style={{ ...caps, color: GOLD }}>{t.menu}</p>
            <div className="mt-6 space-y-1">
              {inv.sections.map((s) => (
                <button key={s.id} type="button" onClick={() => jump(s.id)} className="block w-full py-2.5" style={{ fontFamily: SERIF, fontSize: 24, color: CREAM }}>
                  {s.label}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setMenu(false)} className="mt-6" style={{ ...caps, color: GOLD }}>✕ {t.close}</button>
          </nav>
        </div>
      )}

      <div className="relative z-[1]">
        {/* ─── HERO ─── */}
        <header id={S.hero} className="relative flex min-h-[100svh] flex-col items-center overflow-hidden px-6 pt-10 pb-8 text-center">
          <CanvasFx kind="dust" colors={[GOLD, GOLD_LIGHT, "#FFF3D6"]} density={1.1} />
          <p className="relative hero-in" style={{ ...caps, color: GOLD }}>{t.eyebrow}</p>
          <div className="relative mt-7 w-[68%] max-w-[270px] hero-in" style={{ ["--d" as string]: "150ms" }}>
            <div className="p-[3px]" style={{ clipPath: SAUKELE, background: `linear-gradient(180deg, ${GOLD_LIGHT}, ${GOLD} 60%, #8C6420)` }}>
              <div className="p-[6px]" style={{ clipPath: SAUKELE, background: DEEP }}>
                <div className="overflow-hidden" style={{ clipPath: SAUKELE }}>
                  {inv.mainPhoto ? <img src={inv.mainPhoto} alt="" className="block aspect-[3/4.4] w-full object-cover hero-kenburns" /> : <div className="aspect-[3/4.4]" style={{ background: WINE }} />}
                </div>
              </div>
            </div>
            <span aria-hidden className="absolute left-1/2 -top-4 h-6 w-6 -translate-x-1/2 rotate-45 deco-breathe" style={{ background: GOLD, boxShadow: "0 0 20px rgba(241,213,143,0.8)" }} />
          </div>
          <h1 className="relative mt-8 hero-in" style={{ ...goldText, fontFamily: SERIF, fontWeight: 700, fontSize: "clamp(40px, 12vw, 56px)", lineHeight: 1.02, ["--d" as string]: "350ms" }}>
            {headline}
          </h1>
          <p className="relative mt-2 hero-in" style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 24, color: CREAM, ["--d" as string]: "480ms" }}>
            ұзату тойына шақырамыз
          </p>
          {inv.date && (
            <div className="relative mt-6 flex items-center gap-4 hero-in" style={{ ["--d" as string]: "620ms" }}>
              <span className="h-px w-10" style={{ background: GOLD }} />
              <span style={{ ...caps, fontSize: 12, color: GOLD_LIGHT }}>{inv.dots}</span>
              <span className="h-px w-10" style={{ background: GOLD }} />
            </div>
          )}
          <button type="button" onClick={() => goTo(S.invite)} className="relative mt-auto flex flex-col items-center gap-2 pt-8" style={{ ...caps, fontSize: 10, color: MUTED }}>
            {t.scroll}
            <span className="scroll-cue"><Diamond /></span>
          </button>
        </header>

        {ornament}

        {/* ─── INVITATION ─── */}
        <section id={S.invite} className="relative px-6 py-14 scroll-mt-4">
          <Head kicker={t.invite} title="Құрметті қонақтар!" />
          <Frame className="mx-auto max-w-[400px]">
            <div {...rv("blur")} className="px-6 py-9 text-center" style={{ background: "rgba(42,7,16,0.45)" }}>
              {inv.invitation.split("\n").map((line, i) => (
                <p key={i} className={i ? "mt-3" : ""} style={{ fontSize: 16.5, lineHeight: 1.8, fontWeight: 300, color: i ? MUTED : CREAM }}>
                  {line}
                </p>
              ))}
              {inv.organizer && (
                <div className="mt-8">
                  <p style={{ ...caps, fontSize: 10, color: GOLD }}>{t.hosts}</p>
                  <p className="mt-2" style={{ ...goldText, fontFamily: SERIF, fontSize: 26, fontWeight: 700 }}>{inv.organizer}</p>
                </div>
              )}
            </div>
          </Frame>
          {inv.extraPhoto && (
            <div {...rv("zoom")} className="mx-auto mt-12 w-[62%] max-w-[250px]">
              <div className="p-[3px]" style={{ clipPath: SAUKELE, background: GOLD }}>
                <img src={inv.extraPhoto} alt="" loading="lazy" className="block aspect-[3/4.4] w-full object-cover" style={{ clipPath: SAUKELE }} />
              </div>
            </div>
          )}
        </section>

        {/* ─── DATE ─── */}
        {inv.date && (
          <section id={S.date} className="relative px-6 py-14 scroll-mt-4">
            <Head kicker={t.date} title={t.save} />
            <div {...rv("zoom")} className="mx-auto flex max-w-[360px] items-stretch justify-center">
              <div className="flex flex-1 flex-col items-center justify-center py-4" style={{ borderTop: `1px solid ${LINE}`, borderBottom: `1px solid ${LINE}` }}>
                <span style={{ ...caps, fontSize: 10, color: MUTED }}>{inv.weekday}</span>
              </div>
              <div className="mx-3 flex w-32 shrink-0 flex-col items-center justify-center py-5" style={{ border: `1px solid ${GOLD}`, background: "rgba(92,21,38,0.6)" }}>
                <span style={{ ...caps, fontSize: 10, color: GOLD }}>{inv.month}</span>
                <span style={{ ...goldText, fontFamily: SERIF, fontWeight: 700, fontSize: 76, lineHeight: 1 }}>{inv.date.day}</span>
                <span style={{ ...caps, fontSize: 10, color: GOLD }}>{inv.date.year}</span>
              </div>
              <div className="flex flex-1 flex-col items-center justify-center py-4" style={{ borderTop: `1px solid ${LINE}`, borderBottom: `1px solid ${LINE}` }}>
                <span style={{ ...caps, fontSize: 10, color: MUTED }}>{inv.date.time ?? "—"}</span>
              </div>
            </div>
            {cd && cd.state !== "past" && (
              <div {...rv("rise", 100)} className="mt-10 text-center">
                <p style={{ ...caps, fontSize: 10, color: MUTED }}>{cd.state === "today" ? t.today : t.countdown}</p>
                {cd.state === "before" && (
                  <div className="mx-auto mt-5 flex max-w-[340px] justify-between">
                    {cd.parts.map((v, i) => (
                      <div key={i} className="flex flex-col items-center gap-2">
                        <span className="flex h-[60px] w-[60px] rotate-45 items-center justify-center" style={{ border: `1px solid ${GOLD}`, background: "rgba(92,21,38,0.55)" }}>
                          <span className="-rotate-45" style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 22, color: GOLD_LIGHT }}>{i ? pad2(v) : v}</span>
                        </span>
                        <span className="mt-2" style={{ ...caps, fontSize: 9, letterSpacing: "0.16em", color: MUTED }}>{t.unitsShort[i]}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            {inv.calendar && (
              <div className="mt-10 text-center">
                <GoldButton href={inv.calendar} external>◆ {t.addToCalendar}</GoldButton>
              </div>
            )}
          </section>
        )}

        {ornament}

        {/* ─── PROGRAM ─── */}
        {inv.has.program && (
          <section id={S.program} className="relative px-6 py-14 scroll-mt-4">
            <Head kicker={t.program} title={t.programFull} />
            <div className="mx-auto max-w-[380px]">
              {inv.program.map((p, i) => (
                <div key={i} {...rv("rise", i * 80)} className="grid grid-cols-[76px_20px_1fr] items-center py-3.5" style={{ borderBottom: `1px solid ${LINE}` }}>
                  <span className="text-right" style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 21, color: GOLD_LIGHT }}>{p.time || "◆"}</span>
                  <span className="flex justify-center"><Diamond size={6} /></span>
                  <span className="text-[16px]" style={{ color: CREAM }}>{p.title}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ─── VENUE ─── */}
        {inv.has.venue && (
          <section id={S.venue} className="relative px-6 py-14 scroll-mt-4" style={{ background: "rgba(20,3,8,0.35)" }}>
            <Head kicker={t.venue} title={inv.venueName ?? t.venueFull} />
            {inv.venuePhoto && (
              <Frame className="mx-auto max-w-[360px]">
                <img {...rv("fade")} src={inv.venuePhoto} alt="" loading="lazy" className="block aspect-[4/3] w-full object-cover" />
              </Frame>
            )}
            {inv.venueAddress && <p {...rv("fade")} className="mt-7 text-center text-[16px]" style={{ color: MUTED }}>{inv.venueAddress}</p>}
            <div {...rv("rise")} className="mx-auto mt-5 max-w-[400px] p-1.5" style={{ border: `1px solid ${GOLD}` }}>
              <div className="[filter:sepia(0.35)_saturate(0.9)]">
                <GoogleMapEmbed location={wedding.latitude} address={inv.venueAddress} height={210} radius={0} accentColor={WINE} />
              </div>
            </div>
            {inv.location.mapsUrl && (
              <div className="mt-8 text-center">
                <GoldButton href={inv.location.mapsUrl} external>{t.route} →</GoldButton>
              </div>
            )}
          </section>
        )}

        {/* ─── GALLERY ─── */}
        {inv.has.gallery && (
          <section id={S.gallery} className="relative px-6 py-14 scroll-mt-4">
            <Head kicker={t.gallery} title={t.galleryTitle} />
            <div className="grid grid-cols-2 gap-4">
              {inv.gallery.map((src, i) => (
                <button key={i} type="button" onClick={() => setView(i)} {...rv("zoom", (i % 2) * 100)} className={`block self-start p-[2px] ${i % 2 ? "mt-8" : ""}`} style={{ background: GOLD, clipPath: i % 3 === 0 ? SAUKELE : undefined }}>
                  <img src={src} alt="" loading="lazy" className="block aspect-[3/4] w-full object-cover" style={{ clipPath: i % 3 === 0 ? SAUKELE : undefined }} />
                </button>
              ))}
            </div>
          </section>
        )}

        {/* ─── INFO ─── */}
        {inv.has.info && (
          <section id={S.info} className="relative px-6 py-14 scroll-mt-4">
            <Head kicker={t.info} title={t.infoTitle} />
            <div className="mx-auto max-w-[400px] space-y-4">
              {inv.info.map((it, i) => (
                <Frame key={i}>
                  <div {...rv("rise", i * 80)} className="px-5 py-4" style={{ background: "rgba(42,7,16,0.45)" }}>
                    <p style={{ ...caps, fontSize: 10, color: GOLD }}>{it.title}</p>
                    <p className="mt-1.5 text-[15.5px] leading-relaxed">{it.text}</p>
                  </div>
                </Frame>
              ))}
            </div>
            {inv.tel && (
              <div className="mt-8 text-center">
                <GoldButton href={inv.tel}>☎ {inv.phone}</GoldButton>
              </div>
            )}
          </section>
        )}

        {ornament}

        {/* ─── RSVP: gold segmented control ─── */}
        <section id={S.rsvp} className="relative px-6 py-14 scroll-mt-4">
          <Head kicker={t.rsvp} title={t.rsvpTitle} />
          <div ref={rsvpBox} {...rv("rise")}>
            <Frame className="mx-auto max-w-[400px]">
              <div className="px-5 py-8" style={{ background: "rgba(42,7,16,0.55)" }}>
                {rsvp.done ? (
                  <div className="py-4 text-center">
                    <span className="mx-auto flex h-14 w-14 rotate-45 items-center justify-center" style={{ background: GOLD }}>
                      <span className="-rotate-45 text-xl" style={{ color: DEEP }}>✓</span>
                    </span>
                    <p className="mt-6" style={{ ...goldText, fontFamily: SERIF, fontWeight: 700, fontSize: 40 }}>{rsvp.t.thanks}</p>
                    <p className="mt-1" style={{ color: MUTED }}>{rsvp.t.received}</p>
                    <button type="button" onClick={rsvp.again} className="mt-5" style={{ ...caps, fontSize: 10, color: GOLD }}>{rsvp.t.another}</button>
                  </div>
                ) : (
                  <>
                    <p className="text-center text-[15px]" style={{ color: MUTED }}>{t.rsvpHint}</p>
                    <label className="mt-7 block" style={{ ...caps, fontSize: 10, color: GOLD }}>
                      {rsvp.t.name}
                      <input
                        value={rsvp.name}
                        onChange={(e) => rsvp.setName(e.target.value)}
                        placeholder={rsvp.t.namePlaceholder}
                        className="mt-2 block w-full bg-transparent px-1 py-2.5 outline-none placeholder:text-[rgba(247,235,211,0.35)]"
                        style={{ fontFamily: SERIF, fontSize: 22, letterSpacing: 0, textTransform: "none", color: CREAM, borderBottom: `1px solid ${GOLD}` }}
                      />
                    </label>
                    <p className="mt-8 text-center" style={{ ...caps, fontSize: 10, color: GOLD }}>{rsvp.t.question}</p>
                    <div role="radiogroup" className="relative mt-4 grid grid-cols-3 p-1" style={{ border: `1px solid ${GOLD}` }}>
                      {rsvp.status && (
                        <span
                          aria-hidden
                          className="absolute top-1 bottom-1 transition-all duration-500"
                          style={{ width: "calc((100% - 8px) / 3)", left: `calc(4px + ${rsvp.t.options.findIndex((o) => o.value === rsvp.status)} * (100% - 8px) / 3)`, background: `linear-gradient(180deg, ${GOLD_LIGHT}, ${GOLD})` }}
                        />
                      )}
                      {rsvp.t.options.map((o) => {
                        const on = rsvp.status === o.value;
                        return (
                          <button key={o.value} type="button" role="radio" aria-checked={on} onClick={() => rsvp.setStatus(o.value)} className="relative z-10 px-1 py-3.5 text-center transition-colors">
                            <span className="block text-[13.5px] font-semibold leading-tight" style={{ color: on ? DEEP : CREAM }}>{o.label}</span>
                          </button>
                        );
                      })}
                    </div>
                    {rsvp.status && <p className="mt-3 text-center text-[13px] italic" style={{ fontFamily: SERIF, color: GOLD_LIGHT }}>{rsvp.t.options.find((o) => o.value === rsvp.status)?.desc}</p>}
                    {rsvp.error && <p className="mt-3 text-center text-[13px] text-red-300">{rsvp.error}</p>}
                    <button
                      type="button"
                      onClick={rsvp.submit}
                      disabled={!rsvp.canSubmit}
                      className="mt-8 w-full py-4 transition disabled:opacity-35"
                      style={{ ...caps, fontSize: 12, color: DEEP, background: `linear-gradient(180deg, ${GOLD_LIGHT}, ${GOLD})` }}
                    >
                      {rsvp.loading ? rsvp.t.sending : rsvp.t.send}
                    </button>
                  </>
                )}
              </div>
            </Frame>
          </div>
        </section>

        {/* ─── WISHES: бата scroll ─── */}
        <section id={S.wishes} className="relative px-6 py-14 scroll-mt-4">
          <Head kicker="Бата-тілек" title={t.wishesTitle} />
          <div {...rv("curtain")} className="mx-auto max-w-[400px]">
            <div className="h-5 rounded-full" style={{ background: `linear-gradient(180deg, #8C6420, ${GOLD}, #8C6420)` }} />
            <div className="mx-2 px-5 py-6" style={{ background: `linear-gradient(180deg, ${CREAM}, #EFDDB8)`, color: DEEP }}>
              {wishes.list.length === 0 && <p className="py-4 text-center italic" style={{ fontFamily: SERIF, fontSize: 19 }}>{wishes.t.empty}</p>}
              {(showAll ? wishes.list : wishes.list.slice(0, 4)).map((m, i) => (
                <figure key={m.id} className={i ? "mt-5 pt-5" : ""} style={i ? { borderTop: "1px dashed rgba(92,21,38,0.3)" } : undefined}>
                  <p className="whitespace-pre-line break-words italic" style={{ fontFamily: SERIF, fontSize: 17.5, lineHeight: 1.55 }}>«{m.message}»</p>
                  <figcaption className="mt-2 flex items-center justify-between text-[12.5px] font-semibold" style={{ color: WINE }}>
                    <span>— {m.sender_name}</span>
                    <span className="font-normal opacity-70">{wishes.date(m.created_at)}</span>
                  </figcaption>
                </figure>
              ))}
              {wishes.list.length > 4 && (
                <button type="button" onClick={() => setShowAll((v) => !v)} className="mt-5 block w-full text-center text-[13px] font-semibold underline" style={{ color: WINE }}>
                  {showAll ? wishes.t.less : wishes.t.more(wishes.list.length - 4)}
                </button>
              )}
            </div>
            <div className="h-5 rounded-full" style={{ background: `linear-gradient(180deg, #8C6420, ${GOLD}, #8C6420)` }} />
          </div>

          <div {...rv("rise")} className="mx-auto mt-10 max-w-[400px]">
            <input
              value={wishes.name}
              onChange={(e) => wishes.setName(e.target.value)}
              placeholder={wishes.t.namePlaceholder}
              aria-label={wishes.t.name}
              className="w-full bg-transparent px-1 py-3 text-[16px] outline-none placeholder:text-[rgba(247,235,211,0.4)]"
              style={{ borderBottom: `1px solid ${LINE}` }}
            />
            <textarea
              value={wishes.text}
              onChange={(e) => wishes.setText(e.target.value)}
              placeholder={wishes.t.messagePlaceholder}
              aria-label={wishes.t.message}
              rows={3}
              maxLength={WISH_MAX}
              className="mt-2 w-full resize-none bg-transparent px-1 py-3 text-[16px] outline-none placeholder:text-[rgba(247,235,211,0.4)]"
              style={{ borderBottom: `1px solid ${LINE}` }}
            />
            <div className="mt-4 flex items-center justify-between">
              <span className="text-[12px]" style={{ color: wishes.error ? "#fca5a5" : GOLD }}>
                {wishes.error || (wishes.sent ? wishes.t.sent : `${wishes.text.length}/${WISH_MAX}`)}
              </span>
              <button type="button" onClick={wishes.submit} disabled={!wishes.canSubmit} className="px-6 py-3 disabled:opacity-35" style={{ ...caps, fontSize: 11, color: DEEP, background: `linear-gradient(180deg, ${GOLD_LIGHT}, ${GOLD})` }}>
                {wishes.loading ? wishes.t.sending : wishes.t.send}
              </button>
            </div>
          </div>
        </section>

        {/* ─── FOOTER: ornament menu grid ─── */}
        <footer className="relative px-6 pt-8 pb-28 text-center" style={{ background: "rgba(20,3,8,0.55)" }}>
          {ornament}
          <p className="mt-2" style={{ ...caps, color: GOLD }}>{t.withLove}</p>
          <p className="mt-3" style={{ ...goldText, fontFamily: SERIF, fontWeight: 700, fontSize: 34, lineHeight: 1.15 }}>{inv.organizer ?? t.footer}</p>
          <p className="mt-2 italic" style={{ fontFamily: SERIF, fontSize: 19, color: MUTED }}>{t.footer}</p>
          <Frame className="mx-auto mt-10 max-w-[340px]">
            <nav aria-label={t.menu} className="px-4 py-5">
              <p style={{ ...caps, fontSize: 10, color: GOLD }}>{t.menu}</p>
              <div className="mt-4 grid grid-cols-2 gap-px" style={{ background: LINE }}>
                {inv.sections.map((s) => (
                  <button key={s.id} type="button" onClick={() => goTo(s.id)} className="px-2 py-3 text-[14px]" style={{ background: DEEP, color: CREAM }}>
                    {s.label}
                  </button>
                ))}
                {inv.sections.length % 2 === 1 && (
                  <button type="button" onClick={() => goTo(S.hero)} className="px-2 py-3 text-[14px]" style={{ background: DEEP, color: GOLD }}>
                    ↑ {t.toTop}
                  </button>
                )}
              </div>
              {inv.sections.length % 2 === 0 && (
                <button type="button" onClick={() => goTo(S.hero)} className="mt-4" style={{ ...caps, fontSize: 10, color: GOLD }}>↑ {t.toTop}</button>
              )}
            </nav>
          </Frame>
        </footer>
      </div>

      {view !== null && <Lightbox urls={inv.gallery} index={view} onClose={() => setView(null)} onIndex={setView} closeLabel={t.close} />}
    </div>
  );
}
