"use client";

/**
 * Noir — black-tie editorial. Black and champagne gold, black-and-white
 * photography, Prata (didone) with Raleway, roman-numeral sections, gold
 * dust and sparkle dividers drawn on canvas, a full-screen index menu,
 * a gold-ruled RSVP and a one-at-a-time quote slider for wishes.
 */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Wedding } from "@/lib/supabase";
import GoogleMapEmbed from "@/components/GoogleMapEmbed";
import FloatingMusic from "../FloatingMusic";
import Lightbox from "../Lightbox";
import { rv, RevealWords } from "../motion";
import { buildInvite, goTo, pad2, SECTION_IDS as S, type Lang } from "../kit/data";
import { useCountdown, useRsvp, useWishes, WISH_MAX } from "../kit/guests";
import { burstConfetti, CanvasDivider, CanvasFx, grainUrl, useTexture } from "../kit/canvas";
import { LangSwitch, PaymentLock, useScrolledPast } from "../kit/nav";

const BLACK = "#0C0C0D";
const PANEL = "#141416";
const GOLD = "#D9C3A0";
const GOLD_DEEP = "#B89968";
const IVORY = "#F3EEE6";
const MUTED = "rgba(243,238,230,0.6)";
const LINE = "rgba(217,195,160,0.28)";

const DISPLAY = "'Prata', 'Playfair', Georgia, serif";
const SANS = "'Raleway', system-ui, sans-serif";
const FONTS =
  "@import url('https://fonts.googleapis.com/css2?family=Prata&family=Raleway:ital,wght@0,300;0,400;0,500;0,600;1,300&display=swap');";

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
const caps: CSSProperties = { fontFamily: SANS, fontSize: 11, fontWeight: 600, letterSpacing: "0.32em", textTransform: "uppercase" };

function Head({ n, label, title }: { n: string; label: string; title: string }) {
  return (
    <div className="mb-10 text-center">
      <p {...rv("fade")} style={{ ...caps, color: GOLD }}>
        {n} · {label}
      </p>
      <RevealWords as="h2" text={title} style={{ fontFamily: DISPLAY, fontSize: 36, lineHeight: 1.15, color: IVORY, marginTop: 14 }} />
    </div>
  );
}

function Sec({ id, children }: { id: string; children: ReactNode }) {
  return (
    <section id={id} className="relative px-6 py-16 scroll-mt-4">
      {children}
    </section>
  );
}

function GoldLink({ href, children, external }: { href: string; children: ReactNode; external?: boolean }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 transition-colors hover:bg-[#D9C3A0] hover:text-black"
      style={{ ...caps, fontSize: 11, color: GOLD, border: `1px solid ${GOLD}` }}
    >
      {children}
    </a>
  );
}

const divider = <CanvasDivider kind="sparkle" colors={[GOLD, "#FFF3DC"]} height={56} />;

export default function Noir({ wedding, defaultLang = "kk" }: { wedding: Wedding; defaultLang?: Lang }) {
  const [lang, setLang] = useState<Lang>(defaultLang);
  const inv = buildInvite(wedding, lang, "man");
  const t = inv.t;
  const grain = useTexture(() => grainUrl(0.08, "#ffffff"), []);
  const [view, setView] = useState<number | null>(null);
  const [menu, setMenu] = useState(false);
  const scrolled = useScrolledPast();
  const rsvpBox = useRef<HTMLDivElement>(null);
  const rsvp = useRsvp(inv.id, inv.lang, inv.kind, () => burstConfetti([GOLD, GOLD_DEEP, "#FFF3DC", "#8C7A5B"], rsvpBox.current));
  const wishes = useWishes(inv.id, inv.lang, inv.kind);
  const [q, setQ] = useState(0);
  const cd = useCountdown(inv.date?.date);

  // wish slider: auto-advance
  const total = wishes.list.length;
  useEffect(() => {
    if (total < 2) return;
    const id = window.setInterval(() => setQ((v) => (v + 1) % total), 6000);
    return () => window.clearInterval(id);
  }, [total]);
  useEffect(() => setQ(0), [total]);

  let n = 0;
  const num = () => ROMAN[n++] ?? String(n);

  const jump = (id: string) => {
    setMenu(false);
    window.setTimeout(() => goTo(id), 60);
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ background: BLACK, color: IVORY, fontFamily: SANS }}>
      <style dangerouslySetInnerHTML={{ __html: FONTS }} />
      {grain && <div aria-hidden className="pointer-events-none fixed inset-0 z-[1] opacity-60 mix-blend-overlay" style={{ backgroundImage: `url(${grain})` }} />}
      {inv.locked && <PaymentLock text={t.locked} font={DISPLAY} />}
      <FloatingMusic src={inv.song} color={GOLD} background="rgba(20,20,22,0.88)" />

      {/* menu button + full-screen index */}
      <button
        type="button"
        onClick={() => setMenu(true)}
        className="fixed top-4 z-[70] px-4 py-2.5 transition-all"
        style={{
          ...caps,
          fontSize: 10.5,
          right: "max(16px, calc(50vw - 240px + 16px))",
          color: GOLD,
          border: `1px solid ${LINE}`,
          background: "rgba(12,12,13,0.75)",
          backdropFilter: "blur(10px)",
          opacity: scrolled ? 1 : 0,
          pointerEvents: scrolled ? "auto" : "none",
        }}
      >
        ☰ {t.menu}
      </button>
      {menu && (
        <div className="fixed inset-0 z-[80] flex justify-center" style={{ background: "rgba(8,8,9,0.97)" }} role="dialog" aria-modal="true" aria-label={t.menu}>
          <div className="flex w-full max-w-[480px] flex-col px-8 py-8">
            <div className="flex items-center justify-between">
              <span style={{ fontFamily: DISPLAY, fontSize: 20, color: GOLD }}>{inv.initials}</span>
              <button type="button" onClick={() => setMenu(false)} style={{ ...caps, color: GOLD }}>
                ✕ {t.close}
              </button>
            </div>
            <ol className="mt-12 flex-1 space-y-1 overflow-y-auto">
              {inv.sections.map((s, i) => (
                <li key={s.id}>
                  <button type="button" onClick={() => jump(s.id)} className="flex w-full items-baseline gap-5 py-3 text-left" style={{ borderBottom: `1px solid ${LINE}` }}>
                    <span style={{ ...caps, color: GOLD_DEEP, width: 36 }}>{ROMAN[i]}</span>
                    <span style={{ fontFamily: DISPLAY, fontSize: 28 }}>{s.label}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}

      {/* ─── HERO ─── */}
      <header id={S.hero} className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden px-6 pb-12">
        {inv.mainPhoto && (
          <img src={inv.mainPhoto} alt="" className="absolute inset-0 h-full w-full object-cover hero-kenburns" style={{ filter: "grayscale(1) contrast(1.08) brightness(0.8)" }} />
        )}
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(12,12,13,0.55) 0%, rgba(12,12,13,0.1) 35%, rgba(12,12,13,0.85) 75%, #0C0C0D 100%)" }} />
        <CanvasFx kind="dust" colors={[GOLD, "#FFF3DC"]} density={0.8} />

        <div className="absolute left-6 right-6 top-5 flex items-center justify-between hero-in">
          <span className="flex h-12 w-12 items-center justify-center rounded-full" style={{ border: `1px solid ${GOLD}`, fontFamily: DISPLAY, fontSize: 15, color: GOLD }}>
            {inv.initials.replace(/ /g, "")}
          </span>
          <LangSwitch lang={lang} onChange={setLang} color={GOLD} activeColor={BLACK} activeBackground={GOLD} border={LINE} font={SANS} />
        </div>

        <div className="relative text-center">
          <p className="hero-in" style={{ ...caps, color: GOLD, ["--d" as string]: "200ms" }}>
            {t.eyebrow}
          </p>
          <h1 className="hero-in mt-5" style={{ fontFamily: DISPLAY, fontSize: "clamp(48px, 14vw, 68px)", lineHeight: 1, ["--d" as string]: "400ms" }}>
            {inv.names[0]}
            {inv.names[1] && (
              <>
                <span className="my-3 flex items-center justify-center gap-4" style={{ fontSize: 22, color: GOLD }}>
                  <span className="h-px w-14" style={{ background: GOLD }} />&amp;<span className="h-px w-14" style={{ background: GOLD }} />
                </span>
                {inv.names[1]}
              </>
            )}
          </h1>
          {inv.date && (
            <p className="hero-in mt-7" style={{ ...caps, fontSize: 13, letterSpacing: "0.5em", color: IVORY, ["--d" as string]: "650ms" }}>
              {inv.dots.replace(/ · /g, " · ")}
            </p>
          )}
          <button type="button" onClick={() => goTo(S.invite)} aria-label={t.scroll} className="mx-auto mt-9 block h-14 w-px scroll-cue" style={{ background: `linear-gradient(${GOLD}, transparent)` }} />
        </div>
      </header>

      {/* ─── INVITATION ─── */}
      <Sec id={S.invite}>
        <Head n={num()} label={t.invite} title={inv.kind === "uzatu" ? inv.brideGenitive : t.eyebrow} />
        <div {...rv("blur")} className="mx-auto max-w-[380px] text-center">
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

      {/* ─── DATE ─── */}
      {inv.date && (
        <Sec id={S.date}>
          <Head n={num()} label={t.date} title={t.save} />
          <div {...rv("zoom")} className="relative mx-auto max-w-[360px] px-6 py-10 text-center" style={{ border: `1px solid ${LINE}` }}>
            <span className="absolute -top-px left-1/2 h-px w-24 -translate-x-1/2" style={{ background: GOLD }} />
            <p style={{ ...caps, color: GOLD }}>{inv.weekday}</p>
            <div className="mt-3 flex items-center justify-center gap-5">
              <span style={{ ...caps, color: MUTED, writingMode: "vertical-rl", transform: "rotate(180deg)" }}>{inv.month}</span>
              <span style={{ fontFamily: DISPLAY, fontSize: 150, lineHeight: 0.9, color: IVORY }}>{inv.date.day}</span>
              <span style={{ ...caps, color: MUTED, writingMode: "vertical-rl" }}>{inv.date.year}</span>
            </div>
            {inv.date.time && (
              <p className="mt-5" style={{ ...caps, color: GOLD }}>
                {t.startsAt} · {inv.date.time}
              </p>
            )}
          </div>
          {cd && cd.state !== "past" && (
            <div {...rv("rise", 100)} className="mx-auto mt-10 max-w-[360px] text-center">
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
          {inv.calendar && (
            <div className="mt-10 text-center">
              <GoldLink href={inv.calendar} external>{t.addToCalendar}</GoldLink>
            </div>
          )}
        </Sec>
      )}

      {/* ─── PROGRAM ─── */}
      {inv.has.program && (
        <Sec id={S.program}>
          <Head n={num()} label={t.program} title={t.programFull} />
          <ul className="mx-auto max-w-[380px]">
            {inv.program.map((p, i) => (
              <li key={i} {...rv("rise", i * 80)} className="flex items-baseline gap-6 py-5" style={{ borderTop: `1px solid ${LINE}`, borderBottom: i === inv.program.length - 1 ? `1px solid ${LINE}` : undefined }}>
                <span style={{ fontFamily: DISPLAY, fontSize: 26, color: GOLD, minWidth: 78 }}>{p.time || "—"}</span>
                <span style={{ fontSize: 16, fontWeight: 400 }}>{p.title}</span>
              </li>
            ))}
          </ul>
        </Sec>
      )}

      {divider}

      {/* ─── VENUE ─── */}
      {inv.has.venue && (
        <Sec id={S.venue}>
          <Head n={num()} label={t.venue} title={inv.venueName ?? t.venueFull} />
          {inv.venuePhoto && (
            <div {...rv("curtain")} className="relative mx-auto max-w-[380px]">
              <div>
                <div className="relative">
                  <span className="absolute -right-3 -bottom-3 left-3 top-3" style={{ border: `1px solid ${GOLD}` }} />
                  <img src={inv.venuePhoto} alt="" loading="lazy" className="relative block aspect-[4/3] w-full object-cover" style={{ filter: "grayscale(1) contrast(1.05)" }} />
                </div>
              </div>
            </div>
          )}
          {inv.venueAddress && (
            <p {...rv("fade")} className="mt-10 text-center" style={{ fontSize: 16, fontWeight: 300, color: MUTED }}>
              {inv.venueAddress}
            </p>
          )}
          <div {...rv("rise")} className="mx-auto mt-6 max-w-[380px] [filter:grayscale(1)_invert(0.9)_contrast(0.95)]">
            <GoogleMapEmbed location={wedding.latitude} address={inv.venueAddress} height={210} radius={0} accentColor="#888888" />
          </div>
          {inv.location.mapsUrl && (
            <div className="mt-8 text-center">
              <GoldLink href={inv.location.mapsUrl} external>{t.route} →</GoldLink>
            </div>
          )}
        </Sec>
      )}

      {/* ─── COUPLE ─── */}
      {inv.has.couple && (
        <Sec id={S.couple}>
          <Head n={num()} label={t.couple} title={inv.coupleLine} />
          {inv.couple.length > 0 && (
            <div className="grid grid-cols-2 gap-4">
              {inv.couple.map((p, i) => (
                <figure key={i} {...rv(i ? "right" : "left")} className={i ? "mt-12" : ""}>
                  {p.photo ? (
                    <img src={p.photo} alt={p.name} loading="lazy" className="block aspect-[3/4] w-full object-cover" style={{ filter: "grayscale(1)" }} />
                  ) : (
                    <div className="aspect-[3/4] w-full" style={{ background: PANEL }} />
                  )}
                  <figcaption className="mt-4">
                    <p style={{ fontFamily: DISPLAY, fontSize: 22 }}>{p.name}</p>
                    {p.link && (
                      <a href={p.link} target="_blank" rel="noopener noreferrer" style={{ ...caps, fontSize: 9.5, color: GOLD }}>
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
              <span className="block" style={{ fontSize: 60, lineHeight: 0.6, color: GOLD }}>“</span>
              {inv.poem.split("\n").map((l, i) => (
                <span key={i} className="block">{l}</span>
              ))}
            </blockquote>
          )}
        </Sec>
      )}

      {/* ─── GALLERY: film strip ─── */}
      {inv.has.gallery && (
        <section id={S.gallery} className="relative py-16 scroll-mt-4">
          <div className="px-6">
            <Head n={num()} label={t.gallery} title={t.galleryTitle} />
          </div>
          <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-4" style={{ scrollbarWidth: "none" }}>
            {inv.gallery.map((src, i) => (
              <button key={i} type="button" onClick={() => setView(i)} className="relative w-[78%] shrink-0 snap-center text-left">
                <img src={src} alt="" loading="lazy" className="block aspect-[3/4] w-full object-cover" />
                <span className="absolute bottom-3 left-3" style={{ ...caps, fontSize: 10, color: IVORY }}>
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
          <Head n={num()} label={t.info} title={t.infoTitle} />
          <dl className="mx-auto max-w-[380px]">
            {inv.info.map((it, i) => (
              <div key={i} {...rv("rise", i * 80)} className="py-5" style={{ borderTop: `1px solid ${LINE}` }}>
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
        <p aria-hidden className="text-center" style={{ fontFamily: DISPLAY, fontSize: 64, lineHeight: 1, color: "transparent", WebkitTextStroke: `1px ${GOLD}` }}>
          R.S.V.P.
        </p>
        <Head n={num()} label={t.rsvp} title={t.rsvpTitle} />
        <div ref={rsvpBox} {...rv("rise")} className="mx-auto max-w-[380px]">
          {rsvp.done ? (
            <div className="py-8 text-center" style={{ border: `1px solid ${LINE}` }}>
              <p style={{ fontFamily: DISPLAY, fontSize: 40, color: GOLD }}>{rsvp.t.thanks}</p>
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
              <div role="radiogroup" className="mt-3">
                {rsvp.t.options.map((o) => {
                  const on = rsvp.status === o.value;
                  return (
                    <button
                      key={o.value}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => rsvp.setStatus(o.value)}
                      className="flex w-full items-center gap-4 py-4 text-left"
                      style={{ borderBottom: `1px solid ${LINE}` }}
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center" style={{ border: `1px solid ${GOLD}`, background: on ? GOLD : "transparent" }}>
                        {on && <span style={{ color: BLACK, fontSize: 12 }}>✓</span>}
                      </span>
                      <span style={{ fontFamily: DISPLAY, fontSize: 21, color: on ? GOLD : IVORY }}>{o.label}</span>
                      <span className="ml-auto text-[12px]" style={{ color: MUTED }}>{o.desc}</span>
                    </button>
                  );
                })}
              </div>
              {rsvp.error && <p className="mt-3 text-center text-[13px] text-red-400">{rsvp.error}</p>}
              <button
                type="button"
                onClick={rsvp.submit}
                disabled={!rsvp.canSubmit}
                className="mt-9 w-full py-4 transition-colors disabled:opacity-35"
                style={{ ...caps, fontSize: 12, color: BLACK, background: GOLD }}
              >
                {rsvp.loading ? rsvp.t.sending : rsvp.t.send}
              </button>
            </>
          )}
        </div>
      </Sec>

      {/* ─── WISHES: quote slider ─── */}
      <Sec id={S.wishes}>
        <Head n={num()} label={t.wishes} title={t.wishesTitle} />
        <div {...rv("blur")} className="mx-auto max-w-[380px] text-center">
          {total === 0 ? (
            <p style={{ fontFamily: DISPLAY, fontSize: 22, color: MUTED }}>{wishes.t.empty}</p>
          ) : (
            <div>
              <span className="block" style={{ fontFamily: DISPLAY, fontSize: 90, lineHeight: 0.6, color: GOLD }}>“</span>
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
              <button type="button" onClick={wishes.submit} disabled={!wishes.canSubmit} className="px-6 py-3 disabled:opacity-35" style={{ ...caps, fontSize: 11, color: GOLD, border: `1px solid ${GOLD}` }}>
                {wishes.loading ? wishes.t.sending : wishes.t.send}
              </button>
            </div>
          </div>
        </div>
      </Sec>

      {/* ─── FOOTER: index menu ─── */}
      <footer className="relative overflow-hidden px-8 pt-16 pb-24" style={{ background: PANEL, borderTop: `1px solid ${LINE}` }}>
        <CanvasFx kind="dust" colors={[GOLD]} density={0.5} />
        <div className="relative text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full" style={{ border: `1px solid ${GOLD}`, fontFamily: DISPLAY, fontSize: 18, color: GOLD }}>
            {inv.initials.replace(/ /g, "")}
          </span>
          <p className="mt-6" style={{ fontFamily: DISPLAY, fontSize: 30 }}>{t.footer}</p>
          <p className="mt-2" style={{ ...caps, color: MUTED }}>{inv.coupleLine}</p>
        </div>
        <nav aria-label={t.menu} className="relative mt-12">
          <p style={{ ...caps, color: GOLD }}>{t.menu}</p>
          <ol className="mt-4 grid grid-cols-2 gap-x-6">
            {inv.sections.map((s, i) => (
              <li key={s.id}>
                <button type="button" onClick={() => goTo(s.id)} className="flex w-full items-baseline gap-3 py-2.5 text-left" style={{ borderBottom: `1px solid ${LINE}` }}>
                  <span style={{ ...caps, fontSize: 9.5, color: GOLD_DEEP, width: 26 }}>{ROMAN[i]}</span>
                  <span style={{ fontSize: 14 }}>{s.label}</span>
                </button>
              </li>
            ))}
          </ol>
          <button type="button" onClick={() => goTo(S.hero)} className="mt-8" style={{ ...caps, fontSize: 10, color: GOLD }}>
            ↑ {t.toTop}
          </button>
        </nav>
      </footer>

      {view !== null && <Lightbox urls={inv.gallery} index={view} onClose={() => setView(null)} onIndex={setView} closeLabel={t.close} />}
    </div>
  );
}
