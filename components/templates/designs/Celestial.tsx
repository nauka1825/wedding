"use client";

/**
 * Celestial — a night sky. One twinkling star field (canvas, with shooting
 * stars) behind the whole page, a glowing moon, orbit rings and
 * constellation dividers. Cormorant Unicase with Commissioner. RSVP as
 * glowing planets, wishes as stars in a sky you can tap, and a constellation
 * menu in the footer plus a dark glass dock on top.
 */
import { useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Wedding } from "@/lib/supabase";
import GoogleMapEmbed from "@/components/GoogleMapEmbed";
import FloatingMusic from "../FloatingMusic";
import Lightbox from "../Lightbox";
import { rv, RevealWords } from "../motion";
import { buildInvite, goTo, pad2, SECTION_IDS as S, type Lang } from "../kit/data";
import { useCountdown, useRsvp, useWishes, WISH_MAX } from "../kit/guests";
import { burstConfetti, CanvasDivider, CanvasFx } from "../kit/canvas";
import { LangSwitch, PaymentLock, TopDock } from "../kit/nav";

const NIGHT = "#070B1E";
const STAR = "#F6F1E7";
const GOLD = "#F2D8A7";
const LAV = "#B9B4F0";
const MUTED = "rgba(246,241,231,0.62)";
const LINE = "rgba(185,180,240,0.24)";
const GLOW = "0 0 24px rgba(242,216,167,0.55)";

const DISPLAY = "'Cormorant Unicase', 'Cormorant Garamond', Georgia, serif";
const SANS = "'Commissioner', system-ui, sans-serif";
const FONTS =
  "@import url('https://fonts.googleapis.com/css2?family=Cormorant+Unicase:wght@300;400;500;600&family=Commissioner:wght@300;400;500;600;700&display=swap');" +
  "@keyframes cel-orbit { to { transform: rotate(360deg); } }" +
  ".cel-orbit { animation: cel-orbit 18s linear infinite; }" +
  "@keyframes cel-glow { 0%,100% { opacity: .55; transform: scale(.85); } 50% { opacity: 1; transform: scale(1.15); } }" +
  ".cel-glow { animation: cel-glow 3s ease-in-out infinite; }" +
  "@media (prefers-reduced-motion: reduce) { .cel-orbit, .cel-glow { animation: none; } }";

const caps: CSSProperties = { fontFamily: SANS, fontSize: 11, fontWeight: 600, letterSpacing: "0.3em", textTransform: "uppercase" };

function Head({ label, title }: { label: string; title: string }) {
  return (
    <div className="mb-10 text-center">
      <p {...rv("fade")} style={{ ...caps, color: GOLD }}>
        ✦ {label} ✦
      </p>
      <RevealWords as="h2" text={title} style={{ fontFamily: DISPLAY, fontWeight: 400, fontSize: 40, lineHeight: 1.08, color: STAR, marginTop: 12 }} />
    </div>
  );
}

function Sec({ id, children }: { id: string; children: ReactNode }) {
  return (
    <section id={id} className="relative px-6 py-16 scroll-mt-16">
      {children}
    </section>
  );
}

function Moon({ size = 120 }: { size?: number }) {
  return (
    <div
      aria-hidden
      className="relative rounded-full"
      style={{
        width: size,
        height: size,
        background: "radial-gradient(circle at 35% 35%, #FFF8E6 0%, #F2D8A7 45%, #C9A86B 100%)",
        boxShadow: "0 0 60px rgba(242,216,167,0.55), 0 0 140px rgba(185,180,240,0.25)",
      }}
    >
      {[
        [28, 30, 16],
        [60, 55, 10],
        [40, 68, 8],
        [70, 28, 7],
      ].map(([l, tp, s], i) => (
        <span key={i} className="absolute rounded-full" style={{ left: `${l}%`, top: `${tp}%`, width: `${s}%`, height: `${s}%`, background: "rgba(150,120,70,0.22)" }} />
      ))}
    </div>
  );
}

function Outline({ href, children, external }: { href: string; children: ReactNode; external?: boolean }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 transition-colors"
      style={{ ...caps, fontSize: 11, color: STAR, border: `1px solid ${LAV}`, background: "rgba(185,180,240,0.08)" }}
    >
      {children}
    </a>
  );
}

export default function Celestial({ wedding, defaultLang = "kk" }: { wedding: Wedding; defaultLang?: Lang }) {
  const [lang, setLang] = useState<Lang>(defaultLang);
  const inv = buildInvite(wedding, lang, "toijiri");
  const t = inv.t;
  const [view, setView] = useState<number | null>(null);
  const rsvpBox = useRef<HTMLDivElement>(null);
  const rsvp = useRsvp(inv.id, inv.lang, inv.kind, () => burstConfetti([GOLD, LAV, STAR, "#8E86E8"], rsvpBox.current));
  const wishes = useWishes(inv.id, inv.lang, inv.kind);
  const [picked, setPicked] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const cd = useCountdown(inv.date?.date);

  // Wish stars: stable positions in the sky box.
  const skyStars = useMemo(
    () =>
      wishes.list.slice(0, 14).map((_, i) => {
        const a = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
        const b = Math.sin(i * 78.233 + 1.7) * 12345.6789;
        return { x: 8 + (a - Math.floor(a)) * 84, y: 10 + (b - Math.floor(b)) * 72, s: 10 + ((i * 7) % 9) };
      }),
    [wishes.list],
  );
  const current = wishes.list[Math.min(picked, Math.max(0, wishes.list.length - 1))];
  const divider = <CanvasDivider kind="constellation" colors={[LAV, GOLD]} height={70} />;

  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ background: `linear-gradient(180deg, ${NIGHT} 0%, #0E0C2A 40%, #1B1446 75%, #0B0A22 100%)`, color: STAR, fontFamily: SANS }}>
      <style dangerouslySetInnerHTML={{ __html: FONTS }} />
      <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
        <CanvasFx kind="stars" colors={["#FFFFFF", GOLD, LAV]} density={0.9} />
      </div>
      {inv.locked && <PaymentLock text={t.locked} font={DISPLAY} />}
      <FloatingMusic src={inv.song} color={GOLD} background="rgba(14,12,42,0.85)" />
      <TopDock items={inv.sections} theme={{ background: "rgba(14,12,42,0.7)", color: MUTED, activeBackground: GOLD, activeColor: NIGHT, border: LINE, font: SANS }} />

      <div className="relative z-[1]">
        {/* ─── HERO ─── */}
        <header id={S.hero} className="relative flex min-h-[100svh] flex-col items-center px-6 pt-5 pb-10 text-center">
          <div className="flex w-full items-center justify-between hero-in">
            <span style={{ fontFamily: DISPLAY, fontSize: 20, color: GOLD }}>{inv.initials}</span>
            <LangSwitch lang={lang} onChange={setLang} color={STAR} activeColor={NIGHT} activeBackground={GOLD} border={LINE} font={SANS} />
          </div>

          <div className="relative mt-8 hero-in" style={{ ["--d" as string]: "150ms" }}>
            <div className="absolute -right-4 -top-6 z-10 deco-bob">
              <Moon size={70} />
            </div>
            <div className="relative h-64 w-64">
              <div className="absolute inset-0 rounded-full cel-orbit" style={{ border: `1px dashed ${LINE}` }}>
                <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full" style={{ background: GOLD, boxShadow: GLOW }} />
              </div>
              <div className="absolute inset-5 overflow-hidden rounded-full" style={{ boxShadow: "0 0 0 1px rgba(242,216,167,0.4), 0 0 50px rgba(185,180,240,0.35)" }}>
                {inv.mainPhoto ? <img src={inv.mainPhoto} alt="" className="h-full w-full object-cover hero-kenburns" /> : <div className="h-full w-full" style={{ background: "#2A1F5C" }} />}
              </div>
            </div>
          </div>

          <p className="mt-9 hero-in" style={{ ...caps, color: GOLD, ["--d" as string]: "350ms" }}>{t.eyebrow}</p>
          <h1 className="mt-3 hero-in" style={{ fontFamily: DISPLAY, fontWeight: 300, fontSize: "clamp(44px, 13vw, 60px)", lineHeight: 1, ["--d" as string]: "500ms" }}>
            {inv.names[0]}
            {inv.names[1] && (
              <>
                <span className="my-1 block" style={{ fontSize: 26, color: LAV }}>✦</span>
                {inv.names[1]}
              </>
            )}
          </h1>
          {inv.date && (
            <p className="mt-5 hero-in" style={{ ...caps, fontSize: 12, color: STAR, ["--d" as string]: "650ms" }}>
              {inv.dateLong}
            </p>
          )}
          <button type="button" onClick={() => goTo(S.invite)} className="mt-auto flex flex-col items-center gap-2 pt-8" style={{ ...caps, fontSize: 10, color: MUTED }}>
            {t.scroll}
            <span className="scroll-cue" style={{ color: GOLD }}>✦</span>
          </button>
        </header>

        {/* ─── INVITATION ─── */}
        <Sec id={S.invite}>
          <Head label={t.invite} title={inv.kind === "uzatu" ? inv.brideGenitive : inv.coupleLine} />
          <div {...rv("blur")} className="mx-auto max-w-[380px] text-center">
            {inv.invitation.split("\n").map((line, i) => (
              <p key={i} className={i ? "mt-4" : ""} style={{ fontSize: i ? 16 : 18, lineHeight: 1.8, fontWeight: i ? 300 : 500, color: i ? MUTED : STAR }}>
                {line}
              </p>
            ))}
            {inv.organizer && (
              <div className="mt-9">
                <p style={{ ...caps, fontSize: 10, color: LAV }}>{t.hosts}</p>
                <p className="mt-2" style={{ fontFamily: DISPLAY, fontSize: 26, color: GOLD }}>{inv.organizer}</p>
              </div>
            )}
          </div>
        </Sec>

        {divider}

        {/* ─── DATE ─── */}
        {inv.date && (
          <Sec id={S.date}>
            <Head label={t.date} title={t.save} />
            <div {...rv("zoom")} className="relative mx-auto h-72 w-72">
              <div className="absolute inset-0 rounded-full cel-orbit" style={{ border: `1px solid ${LINE}`, animationDuration: "40s" }}>
                <span className="absolute left-[12%] top-[12%] h-2.5 w-2.5 rounded-full" style={{ background: LAV, boxShadow: "0 0 16px #B9B4F0" }} />
              </div>
              <div className="absolute inset-8 rounded-full" style={{ border: `1px dashed ${LINE}` }} />
              <div className="absolute inset-14 flex flex-col items-center justify-center rounded-full" style={{ background: "radial-gradient(circle at 35% 30%, rgba(242,216,167,0.28), rgba(42,31,92,0.6))", boxShadow: "0 0 60px rgba(242,216,167,0.25)" }}>
                <span style={{ ...caps, fontSize: 10, color: GOLD }}>{inv.month}</span>
                <span style={{ fontFamily: DISPLAY, fontSize: 84, lineHeight: 1, fontWeight: 400 }}>{inv.date.day}</span>
                <span style={{ ...caps, fontSize: 10, color: MUTED }}>{inv.date.year}</span>
              </div>
            </div>
            <p className="mt-6 text-center capitalize" style={{ fontFamily: DISPLAY, fontSize: 24, color: STAR }}>
              {inv.weekday}
              {inv.date.time ? ` · ${inv.date.time}` : ""}
            </p>
            {cd && cd.state !== "past" && (
              <div {...rv("rise", 100)} className="mt-9 text-center">
                <p style={{ ...caps, fontSize: 10, color: MUTED }}>{cd.state === "today" ? t.today : t.countdown}</p>
                {cd.state === "before" && (
                  <div className="mx-auto mt-4 grid max-w-[340px] grid-cols-4 gap-3">
                    {cd.parts.map((v, i) => (
                      <div key={i} className="flex aspect-square flex-col items-center justify-center rounded-full" style={{ border: `1px solid ${LINE}`, background: "rgba(185,180,240,0.07)", boxShadow: i === 3 ? GLOW : undefined }}>
                        <span style={{ fontFamily: DISPLAY, fontSize: 26, lineHeight: 1 }}>{i ? pad2(v) : v}</span>
                        <span style={{ ...caps, fontSize: 8, letterSpacing: "0.14em", color: GOLD }}>{t.unitsShort[i]}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            {inv.calendar && (
              <div className="mt-8 text-center">
                <Outline href={inv.calendar} external>✦ {t.addToCalendar}</Outline>
              </div>
            )}
          </Sec>
        )}

        {/* ─── PROGRAM: constellation line ─── */}
        {inv.has.program && (
          <Sec id={S.program}>
            <Head label={t.program} title={t.programFull} />
            <ol className="relative mx-auto max-w-[340px] pl-10">
              <span className="absolute left-[14px] top-3 bottom-3 w-px" style={{ background: `linear-gradient(${GOLD}, ${LAV}, transparent)` }} />
              {inv.program.map((p, i) => (
                <li key={i} {...rv("right", i * 90)} className="relative py-4">
                  <span className="absolute -left-[31px] top-[22px] h-3 w-3 rounded-full cel-glow" style={{ background: GOLD, boxShadow: GLOW, animationDelay: `${i * 0.4}s` }} />
                  <p style={{ fontFamily: DISPLAY, fontSize: 28, lineHeight: 1, color: GOLD }}>{p.time || "✦"}</p>
                  <p className="mt-1 text-[16px]">{p.title}</p>
                </li>
              ))}
            </ol>
          </Sec>
        )}

        {divider}

        {/* ─── VENUE ─── */}
        {inv.has.venue && (
          <Sec id={S.venue}>
            <Head label={t.venue} title={inv.venueName ?? t.venueFull} />
            {inv.venuePhoto && (
              <div {...rv("zoom")} className="mx-auto h-56 w-56 overflow-hidden rounded-full" style={{ boxShadow: "0 0 0 1px rgba(242,216,167,0.4), 0 0 50px rgba(185,180,240,0.3)" }}>
                <img src={inv.venuePhoto} alt="" loading="lazy" className="h-full w-full object-cover" />
              </div>
            )}
            {inv.venueAddress && <p {...rv("fade")} className="mt-7 text-center text-[16px]" style={{ color: MUTED }}>{inv.venueAddress}</p>}
            <div {...rv("rise")} className="mx-auto mt-6 max-w-[400px] overflow-hidden rounded-[24px] [filter:invert(0.9)_hue-rotate(200deg)_saturate(0.6)_brightness(0.9)]">
              <GoogleMapEmbed location={wedding.latitude} address={inv.venueAddress} height={210} radius={24} accentColor="#666666" />
            </div>
            {inv.location.mapsUrl && (
              <div className="mt-8 text-center">
                <Outline href={inv.location.mapsUrl} external>{t.route} →</Outline>
              </div>
            )}
          </Sec>
        )}

        {/* ─── COUPLE ─── */}
        {inv.has.couple && (
          <Sec id={S.couple}>
            <Head label={t.couple} title={inv.coupleLine} />
            {inv.couple.length > 0 && (
              <div className="relative flex items-start justify-center gap-10">
                {inv.couple.length === 2 && <span className="absolute left-1/4 right-1/4 top-[70px] h-px" style={{ background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)` }} />}
                {inv.couple.map((p, i) => (
                  <figure key={i} {...rv(i ? "right" : "left")} className={`relative text-center ${i ? "mt-10" : ""}`}>
                    <div className="mx-auto h-36 w-36 overflow-hidden rounded-full" style={{ boxShadow: `0 0 0 1px ${GOLD}, 0 0 40px rgba(242,216,167,0.35)` }}>
                      {p.photo ? <img src={p.photo} alt={p.name} loading="lazy" className="h-full w-full object-cover" /> : <div className="h-full w-full" style={{ background: "#2A1F5C" }} />}
                    </div>
                    <figcaption className="mt-4">
                      <p style={{ fontFamily: DISPLAY, fontSize: 26 }}>{p.name}</p>
                      {p.link && (
                        <a href={p.link} target="_blank" rel="noopener noreferrer" style={{ ...caps, fontSize: 9.5, color: LAV }}>
                          {p.handle}
                        </a>
                      )}
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}
            {inv.poem && (
              <blockquote {...rv("blur")} className="mx-auto mt-12 max-w-[340px] text-center" style={{ fontFamily: DISPLAY, fontSize: 23, lineHeight: 1.5, color: GOLD }}>
                {inv.poem.split("\n").map((l, i) => (
                  <span key={i} className="block">{l}</span>
                ))}
              </blockquote>
            )}
          </Sec>
        )}

        {/* ─── GALLERY ─── */}
        {inv.has.gallery && (
          <Sec id={S.gallery}>
            <Head label={t.gallery} title={t.galleryTitle} />
            <div className="grid grid-cols-2 gap-4">
              {inv.gallery.map((src, i) => (
                <button key={i} type="button" onClick={() => setView(i)} {...rv("zoom", (i % 2) * 100)} className={`block overflow-hidden ${i % 3 === 0 ? "rounded-full" : "rounded-[28px]"} ${i % 2 ? "mt-8" : ""}`} style={{ boxShadow: "0 0 0 1px rgba(242,216,167,0.3), 0 0 30px rgba(185,180,240,0.2)" }}>
                  <img src={src} alt="" loading="lazy" className="block aspect-square w-full object-cover" />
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
                <li key={i} {...rv("rise", i * 80)} className="flex gap-4 py-4" style={{ borderTop: `1px solid ${LINE}` }}>
                  <span className="mt-1 text-[14px]" style={{ color: GOLD }}>✦</span>
                  <div>
                    <p style={{ ...caps, fontSize: 10, color: LAV }}>{it.title}</p>
                    <p className="mt-1 text-[15.5px] leading-relaxed">{it.text}</p>
                  </div>
                </li>
              ))}
            </ul>
            {inv.tel && (
              <div className="mt-8 text-center">
                <Outline href={inv.tel}>☾ {t.call} · {inv.phone}</Outline>
              </div>
            )}
          </Sec>
        )}

        {divider}

        {/* ─── RSVP: planets ─── */}
        <Sec id={S.rsvp}>
          <Head label={t.rsvp} title={t.rsvpTitle} />
          <div ref={rsvpBox} {...rv("rise")} className="mx-auto max-w-[380px]">
            {rsvp.done ? (
              <div className="py-6 text-center">
                <div className="mx-auto">
                  <div className="mx-auto w-fit"><Moon size={90} /></div>
                </div>
                <p className="mt-6" style={{ fontFamily: DISPLAY, fontSize: 40, color: GOLD }}>{rsvp.t.thanks}</p>
                <p className="mt-1" style={{ color: MUTED }}>{rsvp.t.received}</p>
                <button type="button" onClick={rsvp.again} className="mt-5" style={{ ...caps, fontSize: 10, color: LAV }}>{rsvp.t.another}</button>
              </div>
            ) : (
              <>
                <p className="text-center text-[15px]" style={{ color: MUTED }}>{t.rsvpHint}</p>
                <input
                  value={rsvp.name}
                  onChange={(e) => rsvp.setName(e.target.value)}
                  placeholder={rsvp.t.namePlaceholder}
                  aria-label={rsvp.t.name}
                  className="mt-7 w-full bg-transparent py-3 text-center outline-none placeholder:text-[rgba(246,241,231,0.35)]"
                  style={{ fontFamily: DISPLAY, fontSize: 26, borderBottom: `1px solid ${GOLD}`, boxShadow: "0 12px 20px -18px rgba(242,216,167,0.9)" }}
                />
                <p className="mt-9 text-center" style={{ ...caps, fontSize: 10, color: LAV }}>{rsvp.t.question}</p>
                <div role="radiogroup" className="mt-5 grid grid-cols-3 gap-3">
                  {rsvp.t.options.map((o, i) => {
                    const on = rsvp.status === o.value;
                    const colors = [GOLD, LAV, "#8C95B8"];
                    return (
                      <button key={o.value} type="button" role="radio" aria-checked={on} onClick={() => rsvp.setStatus(o.value)} className="flex flex-col items-center gap-3">
                        <span className="relative flex h-20 w-20 items-center justify-center">
                          {on && <span className="absolute inset-0 rounded-full cel-orbit" style={{ border: `1px dashed ${colors[i]}`, animationDuration: "6s" }} />}
                          <span
                            className="h-12 w-12 rounded-full transition-all duration-500"
                            style={{
                              background: `radial-gradient(circle at 35% 30%, #fff, ${colors[i]} 55%, rgba(0,0,0,0.4))`,
                              boxShadow: on ? `0 0 30px ${colors[i]}` : "none",
                              opacity: on ? 1 : 0.55,
                              transform: on ? "scale(1.12)" : "scale(1)",
                            }}
                          />
                        </span>
                        <span className="text-[13px] font-semibold leading-tight" style={{ color: on ? GOLD : STAR }}>{o.label}</span>
                      </button>
                    );
                  })}
                </div>
                {rsvp.error && <p className="mt-3 text-center text-[13px] text-red-300">{rsvp.error}</p>}
                <button
                  type="button"
                  onClick={rsvp.submit}
                  disabled={!rsvp.canSubmit}
                  className="mt-9 w-full rounded-full py-4 transition disabled:opacity-35"
                  style={{ ...caps, fontSize: 12, color: NIGHT, background: `linear-gradient(90deg, ${GOLD}, ${LAV})`, boxShadow: GLOW }}
                >
                  {rsvp.loading ? rsvp.t.sending : rsvp.t.send}
                </button>
              </>
            )}
          </div>
        </Sec>

        {/* ─── WISHES: a sky of wishes ─── */}
        <Sec id={S.wishes}>
          <Head label={t.wishes} title={t.wishesTitle} />
          {wishes.list.length > 0 ? (
            <div {...rv("fade")} className="mx-auto max-w-[420px]">
              <div className="relative h-56 overflow-hidden rounded-[28px]" style={{ background: "radial-gradient(ellipse at 50% 120%, rgba(185,180,240,0.25), rgba(7,11,30,0.4))", border: `1px solid ${LINE}` }}>
                {skyStars.map((s, i) => (
                  <button
                    key={wishes.list[i].id}
                    type="button"
                    aria-label={wishes.list[i].sender_name}
                    onClick={() => setPicked(i)}
                    className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full cel-glow"
                    style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, background: i === picked ? GOLD : STAR, boxShadow: i === picked ? "0 0 22px 6px rgba(242,216,167,0.8)" : "0 0 12px rgba(255,255,255,0.7)", animationDelay: `${i * 0.37}s` }}
                  />
                ))}
                <p className="absolute bottom-3 left-0 right-0 text-center" style={{ ...caps, fontSize: 9, color: MUTED }}>{wishes.t.count(wishes.list.length)}</p>
              </div>
              {current && (
                <figure key={current.id} className="mt-5 text-center hero-in">
                  <p className="whitespace-pre-line break-words" style={{ fontFamily: DISPLAY, fontSize: 22, lineHeight: 1.5 }}>“{current.message}”</p>
                  <figcaption className="mt-3" style={{ ...caps, fontSize: 10, color: GOLD }}>
                    {current.sender_name} · {wishes.date(current.created_at)}
                  </figcaption>
                </figure>
              )}
            </div>
          ) : (
            <p className="text-center" style={{ fontFamily: DISPLAY, fontSize: 22, color: MUTED }}>{wishes.t.empty}</p>
          )}

          <div {...rv("rise")} className="mx-auto mt-10 max-w-[400px] rounded-[28px] p-5" style={{ background: "rgba(14,12,42,0.55)", border: `1px solid ${LINE}`, backdropFilter: "blur(8px)" }}>
            <input
              value={wishes.name}
              onChange={(e) => wishes.setName(e.target.value)}
              placeholder={wishes.t.namePlaceholder}
              aria-label={wishes.t.name}
              className="w-full bg-transparent py-2.5 text-[16px] outline-none placeholder:text-[rgba(246,241,231,0.35)]"
              style={{ borderBottom: `1px solid ${LINE}` }}
            />
            <textarea
              value={wishes.text}
              onChange={(e) => wishes.setText(e.target.value)}
              placeholder={wishes.t.messagePlaceholder}
              aria-label={wishes.t.message}
              rows={3}
              maxLength={WISH_MAX}
              className="mt-2 w-full resize-none bg-transparent py-2.5 text-[16px] outline-none placeholder:text-[rgba(246,241,231,0.35)]"
            />
            <div className="mt-3 flex items-center justify-between">
              <span className="text-[12px]" style={{ color: wishes.error ? "#fca5a5" : GOLD }}>
                {wishes.error || (wishes.sent ? wishes.t.sent : `${wishes.text.length}/${WISH_MAX}`)}
              </span>
              <button type="button" onClick={wishes.submit} disabled={!wishes.canSubmit} className="rounded-full px-5 py-2.5 disabled:opacity-35" style={{ ...caps, fontSize: 10.5, color: NIGHT, background: GOLD }}>
                {wishes.loading ? wishes.t.sending : `✦ ${wishes.t.send}`}
              </button>
            </div>
          </div>

          {wishes.list.length > 1 && (
            <div className="mx-auto mt-8 max-w-[400px]">
              <button type="button" onClick={() => setShowAll((v) => !v)} className="mx-auto block" style={{ ...caps, fontSize: 10, color: LAV }}>
                {showAll ? wishes.t.less : wishes.t.count(wishes.list.length)} {showAll ? "▴" : "▾"}
              </button>
              {showAll && (
                <ul className="mt-4">
                  {wishes.list.map((m) => (
                    <li key={m.id} className="py-3" style={{ borderTop: `1px solid ${LINE}` }}>
                      <p className="text-[12px] font-semibold" style={{ color: GOLD }}>{m.sender_name} · <span style={{ color: MUTED }}>{wishes.date(m.created_at)}</span></p>
                      <p className="mt-1 whitespace-pre-line break-words text-[15px]">{m.message}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </Sec>

        {/* ─── FOOTER: constellation menu ─── */}
        <footer className="relative px-6 pt-14 pb-28 text-center">
          <div className="mx-auto w-fit"><Moon size={84} /></div>
          <p className="mt-6" style={{ fontFamily: DISPLAY, fontSize: 34, lineHeight: 1.1 }}>{t.footer}</p>
          <p className="mt-2" style={{ ...caps, fontSize: 10, color: GOLD }}>{inv.coupleLine}</p>
          <nav aria-label={t.menu} className="relative mx-auto mt-10 max-w-[300px] text-left">
            <p className="mb-3 text-center" style={{ ...caps, fontSize: 10, color: LAV }}>{t.menu}</p>
            <span className="absolute left-[9px] top-10 bottom-14 w-px" style={{ background: `linear-gradient(${GOLD}, ${LAV})` }} />
            {inv.sections.map((s, i) => (
              <button key={s.id} type="button" onClick={() => goTo(s.id)} className="relative flex w-full items-center gap-4 py-2 text-left">
                <span className="relative z-10 h-[18px] w-[18px] shrink-0 rounded-full" style={{ background: NIGHT, border: `1px solid ${GOLD}` }}>
                  <span className="absolute inset-[4px] rounded-full" style={{ background: i % 2 ? LAV : GOLD }} />
                </span>
                <span className="text-[15px]">{s.label}</span>
              </button>
            ))}
            <button type="button" onClick={() => goTo(S.hero)} className="mt-4 block w-full text-center" style={{ ...caps, fontSize: 10, color: GOLD }}>
              ↑ {t.toTop}
            </button>
          </nav>
        </footer>
      </div>

      {view !== null && <Lightbox urls={inv.gallery} index={view} onClose={() => setView(null)} onIndex={setView} closeLabel={t.close} />}
    </div>
  );
}
