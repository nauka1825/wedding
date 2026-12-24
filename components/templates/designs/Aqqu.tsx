"use client";

/**
 * Аққу — қыз ұзату, quiet and airy. Ivory paper, pearl and silver, a blush
 * accent; slow falling feathers (canvas) and water-ripple dividers. EB
 * Garamond italic with IBM Plex Sans, Kazakh only. Lots of white space and
 * thin lines. RSVP as a pearl radio list, wishes as a vertical timeline,
 * and a thin two-column menu in the footer.
 */
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Wedding } from "@/lib/supabase";
import GoogleMapEmbed from "@/components/GoogleMapEmbed";
import FloatingMusic from "../FloatingMusic";
import Lightbox from "../Lightbox";
import { rv, RevealWords } from "../motion";
import { buildInvite, goTo, pad2, SECTION_IDS as S } from "../kit/data";
import { useCountdown, useRsvp, useWishes, WISH_MAX } from "../kit/guests";
import { burstConfetti, CanvasDivider, CanvasFx } from "../kit/canvas";
import { useActiveSection } from "../kit/nav";

const IVORY = "#FAF8F3";
const PEARL = "#ECE8E1";
const SILVER = "#9AA5B1";
const INK = "#23272B";
const MUTED = "#6B737B";
const BLUSH = "#E9D6D0";
const BLUSH_TEXT = "#A0675A";
const LINE = "rgba(35,39,43,0.12)";

const SERIF = "'EB Garamond', Georgia, serif";
const SANS = "'IBM Plex Sans', system-ui, sans-serif";
const FONTS = "@import url('https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;1,400;1,500&family=IBM+Plex+Sans:wght@300;400;500;600&display=swap');";

const label: CSSProperties = { fontFamily: SANS, fontSize: 10.5, fontWeight: 500, letterSpacing: "0.28em", textTransform: "uppercase", color: SILVER };

function Head({ n, kicker, title }: { n: number; kicker: string; title: string }) {
  return (
    <div className="mb-10">
      <p {...rv("fade")} className="flex items-center gap-3" style={label}>
        <span style={{ color: BLUSH_TEXT }}>{pad2(n)}</span>
        <span className="h-px w-8" style={{ background: SILVER }} />
        {kicker}
      </p>
      <RevealWords as="h2" text={title} style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 400, fontSize: 40, lineHeight: 1.08, color: INK, marginTop: 12 }} />
    </div>
  );
}

function Sec({ id, children, tone }: { id: string; children: ReactNode; tone?: boolean }) {
  return (
    <section id={id} className="relative px-7 py-16 scroll-mt-4" style={tone ? { background: PEARL } : undefined}>
      {children}
    </section>
  );
}

function LineLink({ href, children, external }: { href: string; children: ReactNode; external?: boolean }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="group inline-flex items-center gap-3 py-2 text-[13px] font-medium uppercase tracking-[0.2em]"
      style={{ color: INK, borderBottom: `1px solid ${INK}` }}
    >
      {children}
      <span className="transition-transform group-hover:translate-x-1">→</span>
    </a>
  );
}

export default function Aqqu({ wedding }: { wedding: Wedding; defaultLang?: "kk" | "mn" }) {
  const inv = buildInvite(wedding, "kk", "women");
  const t = inv.t;
  const [view, setView] = useState<number | null>(null);
  const rsvpBox = useRef<HTMLDivElement>(null);
  const rsvp = useRsvp(inv.id, inv.lang, inv.kind, () => burstConfetti([SILVER, BLUSH, "#FFFFFF", PEARL], rsvpBox.current));
  const wishes = useWishes(inv.id, inv.lang, inv.kind);
  const [showAll, setShowAll] = useState(false);
  const cd = useCountdown(inv.date?.date);
  const active = useActiveSection(inv.sections.map((s) => s.id));
  const ripple = <CanvasDivider kind="ripple" colors={[SILVER, BLUSH]} height={70} />;
  const headline = inv.kind === "uzatu" ? inv.brideGenitive : inv.coupleLine;
  let n = 0;
  const num = () => ++n;

  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ background: IVORY, color: INK, fontFamily: SANS }}>
      <style dangerouslySetInnerHTML={{ __html: FONTS }} />
      {inv.locked && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center" style={{ background: "rgba(250,248,243,0.94)" }}>
          <p style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 26 }}>{t.locked}</p>
        </div>
      )}
      <FloatingMusic src={inv.song} color={INK} background="rgba(255,255,255,0.85)" />

      {/* Side progress rail: one dot per section. */}
      <nav aria-label={t.menu} className="fixed top-1/2 z-30 flex -translate-y-1/2 flex-col gap-2.5" style={{ right: "max(6px, calc(50vw - 240px + 6px))" }}>
        {inv.sections.map((s) => (
          <button key={s.id} type="button" onClick={() => goTo(s.id)} aria-label={s.label} className="flex h-4 w-4 items-center justify-center">
            <span className="rounded-full transition-all duration-300" style={{ width: active === s.id ? 8 : 4, height: active === s.id ? 8 : 4, background: active === s.id ? BLUSH_TEXT : SILVER, opacity: active === s.id ? 1 : 0.55 }} />
          </button>
        ))}
      </nav>

      {/* ─── HERO ─── */}
      <header id={S.hero} className="relative min-h-[100svh] overflow-hidden px-7 pt-8 pb-10">
        <CanvasFx kind="feathers" colors={["#FFFFFF", PEARL, BLUSH]} density={0.8} />
        <div className="relative flex items-center justify-between hero-in" style={label}>
          <span>{t.eyebrow}</span>
          {inv.date && <span>{inv.dots}</span>}
        </div>
        <div className="relative mt-8 hero-in" style={{ ["--d" as string]: "150ms" }}>
          <div className="ml-auto w-[78%] overflow-hidden rounded-t-[999px]" style={{ background: PEARL }}>
            {inv.mainPhoto ? <img src={inv.mainPhoto} alt="" className="block aspect-[3/4] w-full object-cover hero-kenburns" /> : <div className="aspect-[3/4]" />}
          </div>
          <span aria-hidden className="absolute -left-2 top-[18%] h-[64%] w-px" style={{ background: SILVER }} />
        </div>
        <h1 className="relative mt-8 hero-in" style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 400, fontSize: "clamp(46px, 14vw, 64px)", lineHeight: 0.98, ["--d" as string]: "350ms" }}>
          {headline}
        </h1>
        <p className="relative mt-3 hero-in" style={{ fontFamily: SERIF, fontSize: 22, color: BLUSH_TEXT, ["--d" as string]: "480ms" }}>
          ұзату тойы
        </p>
        {inv.date && (
          <p className="relative mt-5 hero-in capitalize" style={{ fontSize: 14.5, color: MUTED, ["--d" as string]: "600ms" }}>
            {inv.dateLong}
            {inv.date.time ? `, ${inv.date.time}` : ""} · {inv.weekday}
          </p>
        )}
        <button type="button" onClick={() => goTo(S.invite)} className="relative mt-10 flex items-center gap-3" style={label}>
          <span className="h-10 w-px scroll-cue" style={{ background: INK }} />
          {t.scroll}
        </button>
      </header>

      {/* ─── INVITATION ─── */}
      <Sec id={S.invite}>
        <Head n={num()} kicker={t.invite} title="Құрметті ағайын!" />
        <div {...rv("blur")}>
          {inv.invitation.split("\n").map((line, i) => (
            <p key={i} className={i ? "mt-4" : ""} style={{ fontFamily: SERIF, fontSize: i ? 19 : 22, lineHeight: 1.55, color: i ? MUTED : INK }}>
              {line}
            </p>
          ))}
        </div>
        {inv.organizer && (
          <div {...rv("rise")} className="mt-10 flex items-baseline gap-4 pt-5" style={{ borderTop: `1px solid ${LINE}` }}>
            <span style={label}>{t.hosts}</span>
            <span style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 24 }}>{inv.organizer}</span>
          </div>
        )}
        {inv.extraPhoto && (
          <div {...rv("curtain")} className="mt-12 w-[70%] overflow-hidden rounded-b-[999px]" style={{ background: PEARL }}>
            <img src={inv.extraPhoto} alt="" loading="lazy" className="block aspect-[3/4] w-full object-cover" />
          </div>
        )}
      </Sec>

      {ripple}

      {/* ─── DATE ─── */}
      {inv.date && (
        <Sec id={S.date}>
          <Head n={num()} kicker={t.date} title={t.save} />
          <div {...rv("rise")} className="grid grid-cols-3" style={{ borderTop: `1px solid ${INK}`, borderBottom: `1px solid ${INK}` }}>
            {[
              [pad2(inv.date.day), inv.month],
              [String(inv.date.year), inv.weekday],
              [inv.date.time ?? "—", t.startsAt],
            ].map(([big, small], i) => (
              <div key={i} className="py-6 text-center" style={i ? { borderLeft: `1px solid ${LINE}` } : undefined}>
                <p style={{ fontFamily: SERIF, fontSize: i ? 34 : 50, lineHeight: 1.05 }}>{big}</p>
                <p className="mt-2 capitalize" style={{ ...label, letterSpacing: "0.14em" }}>{small}</p>
              </div>
            ))}
          </div>
          {cd && cd.state !== "past" && (
            <div {...rv("fade", 100)} className="mt-10">
              <p style={label}>{cd.state === "today" ? t.today : t.countdown}</p>
              {cd.state === "before" && (
                <p className="mt-3" style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 26, lineHeight: 1.4 }}>
                  {cd.parts.map((v, i) => (
                    <span key={i} className="mr-4 inline-block">
                      <span style={{ fontStyle: "normal", fontSize: 38 }}>{i ? pad2(v) : v}</span> <span style={{ fontSize: 18, color: MUTED }}>{t.units[i]}</span>
                    </span>
                  ))}
                </p>
              )}
            </div>
          )}
          {inv.calendar && (
            <div className="mt-8">
              <LineLink href={inv.calendar} external>{t.addToCalendar}</LineLink>
            </div>
          )}
        </Sec>
      )}

      {/* ─── PROGRAM ─── */}
      {inv.has.program && (
        <Sec id={S.program} tone>
          <Head n={num()} kicker={t.program} title={t.programFull} />
          <ol>
            {inv.program.map((p, i) => (
              <li key={i} {...rv("rise", i * 80)} className="flex items-baseline gap-6 py-4" style={{ borderTop: `1px solid ${LINE}` }}>
                <span className="w-16 shrink-0" style={{ fontFamily: SERIF, fontSize: 24 }}>{p.time || "—"}</span>
                <span className="text-[16px]">{p.title}</span>
              </li>
            ))}
          </ol>
        </Sec>
      )}

      {/* ─── VENUE ─── */}
      {inv.has.venue && (
        <Sec id={S.venue}>
          <Head n={num()} kicker={t.venue} title={inv.venueName ?? t.venueFull} />
          {inv.venuePhoto && (
            <div {...rv("curtain")} className="overflow-hidden" style={{ background: PEARL }}>
              <img src={inv.venuePhoto} alt="" loading="lazy" className="block aspect-[16/10] w-full object-cover" />
            </div>
          )}
          {inv.venueAddress && <p {...rv("fade")} className="mt-6" style={{ fontFamily: SERIF, fontSize: 20, color: MUTED }}>{inv.venueAddress}</p>}
          <div {...rv("rise")} className="mt-5 overflow-hidden [filter:grayscale(0.85)_contrast(0.95)]" style={{ border: `1px solid ${LINE}` }}>
            <GoogleMapEmbed location={wedding.latitude} address={inv.venueAddress} height={210} radius={0} accentColor={SILVER} />
          </div>
          {inv.location.mapsUrl && (
            <div className="mt-7">
              <LineLink href={inv.location.mapsUrl} external>{t.route}</LineLink>
            </div>
          )}
        </Sec>
      )}

      {ripple}

      {/* ─── GALLERY ─── */}
      {inv.has.gallery && (
        <Sec id={S.gallery}>
          <Head n={num()} kicker={t.gallery} title={t.galleryTitle} />
          <div className="space-y-3">
            {inv.gallery.map((src, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setView(i)}
                {...rv(i % 2 ? "right" : "left")}
                className={`block overflow-hidden ${i % 3 === 0 ? "w-full" : i % 3 === 1 ? "w-[72%]" : "ml-auto w-[72%]"}`}
                style={{ background: PEARL, borderRadius: i % 3 === 0 ? 0 : i % 3 === 1 ? "999px 999px 0 0" : "0 0 999px 999px" }}
              >
                <img src={src} alt="" loading="lazy" className={`block w-full object-cover ${i % 3 === 0 ? "aspect-[16/10]" : "aspect-[3/4]"}`} />
              </button>
            ))}
          </div>
        </Sec>
      )}

      {/* ─── INFO ─── */}
      {inv.has.info && (
        <Sec id={S.info} tone>
          <Head n={num()} kicker={t.info} title={t.infoTitle} />
          <dl>
            {inv.info.map((it, i) => (
              <div key={i} {...rv("rise", i * 70)} className="py-4" style={{ borderTop: `1px solid ${LINE}` }}>
                <dt style={label}>{it.title}</dt>
                <dd className="mt-1.5" style={{ fontFamily: SERIF, fontSize: 19, lineHeight: 1.5 }}>{it.text}</dd>
              </div>
            ))}
          </dl>
          {inv.tel && (
            <div className="mt-7">
              <LineLink href={inv.tel}>{t.call} · {inv.phone}</LineLink>
            </div>
          )}
        </Sec>
      )}

      {/* ─── RSVP: pearl radio list ─── */}
      <Sec id={S.rsvp}>
        <Head n={num()} kicker={t.rsvp} title={t.rsvpTitle} />
        <div ref={rsvpBox} {...rv("rise")}>
          {rsvp.done ? (
            <div className="py-6">
              <p style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 44 }}>{rsvp.t.thanks}</p>
              <p className="mt-1" style={{ color: MUTED }}>{rsvp.t.received}</p>
              <button type="button" onClick={rsvp.again} className="mt-6" style={{ ...label, color: BLUSH_TEXT }}>{rsvp.t.another} →</button>
            </div>
          ) : (
            <>
              <p className="text-[15px]" style={{ color: MUTED }}>{t.rsvpHint}</p>
              <label className="mt-8 block" style={label}>
                {rsvp.t.name}
                <input
                  value={rsvp.name}
                  onChange={(e) => rsvp.setName(e.target.value)}
                  placeholder={rsvp.t.namePlaceholder}
                  className="mt-2 block w-full bg-transparent py-3 outline-none placeholder:text-[#B9BEC4]"
                  style={{ fontFamily: SERIF, fontSize: 24, letterSpacing: 0, textTransform: "none", color: INK, borderBottom: `1px solid ${INK}` }}
                />
              </label>
              <p className="mt-9" style={label}>{rsvp.t.question}</p>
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
                      className="flex w-full items-center gap-5 py-4 text-left"
                      style={{ borderBottom: `1px solid ${LINE}` }}
                    >
                      <span
                        className="relative h-6 w-6 shrink-0 rounded-full transition-all duration-300"
                        style={{
                          background: on ? "radial-gradient(circle at 35% 30%, #FFFFFF, #F1E6E2 45%, #C9B3AC)" : "transparent",
                          border: on ? "none" : `1px solid ${SILVER}`,
                          boxShadow: on ? "0 4px 10px rgba(160,103,90,0.35), inset -2px -3px 5px rgba(0,0,0,0.08)" : "none",
                        }}
                      />
                      <span className="flex-1">
                        <span className="block" style={{ fontFamily: SERIF, fontSize: 22, fontStyle: on ? "italic" : "normal" }}>{o.label}</span>
                        <span className="block text-[12.5px]" style={{ color: MUTED }}>{o.desc}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
              {rsvp.error && <p className="mt-3 text-[13px] text-red-700">{rsvp.error}</p>}
              <button
                type="button"
                onClick={rsvp.submit}
                disabled={!rsvp.canSubmit}
                className="mt-9 w-full py-4 text-[13px] font-medium uppercase tracking-[0.24em] transition disabled:opacity-30"
                style={{ background: INK, color: IVORY }}
              >
                {rsvp.loading ? rsvp.t.sending : rsvp.t.send}
              </button>
            </>
          )}
        </div>
      </Sec>

      {/* ─── WISHES: timeline ─── */}
      <Sec id={S.wishes} tone>
        <Head n={num()} kicker={t.wishes} title={t.wishesTitle} />
        {wishes.list.length === 0 ? (
          <p style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 21, color: MUTED }}>{wishes.t.empty}</p>
        ) : (
          <ol className="relative ml-2 pl-7" style={{ borderLeft: `1px solid ${SILVER}` }}>
            {(showAll ? wishes.list : wishes.list.slice(0, 5)).map((m) => (
              <li key={m.id} className="relative pb-8 last:pb-2">
                <span className="absolute -left-[33px] top-1.5 h-[11px] w-[11px] rounded-full" style={{ background: IVORY, border: `1px solid ${BLUSH_TEXT}` }} />
                <p style={label}>{wishes.date(m.created_at)}</p>
                <p className="mt-2 whitespace-pre-line break-words" style={{ fontFamily: SERIF, fontSize: 19, lineHeight: 1.5 }}>{m.message}</p>
                <p className="mt-2 text-[13px] font-medium" style={{ color: BLUSH_TEXT }}>— {m.sender_name}</p>
              </li>
            ))}
          </ol>
        )}
        {wishes.list.length > 5 && (
          <button type="button" onClick={() => setShowAll((v) => !v)} className="mt-4" style={{ ...label, color: INK }}>
            {showAll ? wishes.t.less : wishes.t.more(wishes.list.length - 5)} {showAll ? "↑" : "↓"}
          </button>
        )}
        <div {...rv("rise")} className="mt-12">
          <input
            value={wishes.name}
            onChange={(e) => wishes.setName(e.target.value)}
            placeholder={wishes.t.namePlaceholder}
            aria-label={wishes.t.name}
            className="w-full bg-transparent py-3 text-[16px] outline-none placeholder:text-[#A7ADB3]"
            style={{ borderBottom: `1px solid ${INK}` }}
          />
          <textarea
            value={wishes.text}
            onChange={(e) => wishes.setText(e.target.value)}
            placeholder={wishes.t.messagePlaceholder}
            aria-label={wishes.t.message}
            rows={3}
            maxLength={WISH_MAX}
            className="mt-2 w-full resize-none bg-transparent py-3 outline-none placeholder:text-[#A7ADB3]"
            style={{ fontFamily: SERIF, fontSize: 19, borderBottom: `1px solid ${INK}` }}
          />
          <div className="mt-4 flex items-center justify-between">
            <span className="text-[12px]" style={{ color: wishes.error ? "#b91c1c" : MUTED }}>
              {wishes.error || (wishes.sent ? wishes.t.sent : `${wishes.text.length}/${WISH_MAX}`)}
            </span>
            <button type="button" onClick={wishes.submit} disabled={!wishes.canSubmit} className="px-6 py-3 text-[12px] font-medium uppercase tracking-[0.22em] disabled:opacity-30" style={{ background: INK, color: IVORY }}>
              {wishes.loading ? wishes.t.sending : wishes.t.send}
            </button>
          </div>
        </div>
      </Sec>

      {/* ─── FOOTER: two-column menu ─── */}
      <footer className="relative overflow-hidden px-7 pt-6 pb-28">
        {ripple}
        <p className="mt-4 text-center" style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 36, lineHeight: 1.15 }}>{t.footer}</p>
        <p className="mt-2 text-center" style={label}>{t.withLove}{inv.organizer ? ` · ${inv.organizer}` : ""}</p>
        <nav aria-label={t.menu} className="mt-12" style={{ borderTop: `1px solid ${INK}` }}>
          <p className="py-3" style={label}>{t.menu}</p>
          <div className="grid grid-cols-2 gap-x-6">
            {inv.sections.map((s, i) => (
              <button key={s.id} type="button" onClick={() => goTo(s.id)} className="flex items-baseline gap-2 py-2.5 text-left" style={{ borderTop: `1px solid ${LINE}` }}>
                <span className="text-[10.5px]" style={{ color: SILVER }}>{pad2(i + 1)}</span>
                <span className="text-[14.5px]">{s.label}</span>
              </button>
            ))}
          </div>
          <button type="button" onClick={() => goTo(S.hero)} className="mt-6 w-full py-3 text-center" style={{ ...label, color: INK, borderTop: `1px solid ${LINE}` }}>
            ↑ {t.toTop}
          </button>
        </nav>
      </footer>

      {view !== null && <Lightbox urls={inv.gallery} index={view} onClose={() => setView(null)} onIndex={setView} closeLabel={t.close} />}
    </div>
  );
}
