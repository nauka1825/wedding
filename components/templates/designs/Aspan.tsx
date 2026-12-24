"use client";

/**
 * Аспан — қыз ұзату, soft sky. Pale blue sky with drifting clouds (canvas),
 * cloud-shaped photo frames, breeze-and-birds dividers. Alice with Golos
 * Text, Kazakh only. RSVP as cloud pills, wishes (бата) as speech bubbles,
 * a sky dock on top and a dotted menu in the footer.
 */
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Wedding } from "@/lib/supabase";
import GoogleMapEmbed from "@/components/GoogleMapEmbed";
import FloatingMusic from "../FloatingMusic";
import Lightbox from "../Lightbox";
import { rv, RevealWords } from "../motion";
import { buildInvite, goTo, monthMatrix, pad2, SECTION_IDS as S, WEEK_SHORT } from "../kit/data";
import { useCountdown, useRsvp, useWishes, WISH_MAX } from "../kit/guests";
import { burstConfetti, CanvasDivider, CanvasFx } from "../kit/canvas";
import { PaymentLock, TopDock } from "../kit/nav";

const SKY = "#EAF4FB";
const SKY_TOP = "#C9E2F5";
const WHITE = "#FFFFFF";
const BLUE = "#6FA8DC";
const DEEP = "#1F4E79";
const MUTED = "#5D7A93";
const BLUSH = "#F4D7DE";

const SERIF = "'Alice', 'Cormorant Garamond', Georgia, serif";
const SANS = "'Golos Text', system-ui, sans-serif";
const FONTS = "@import url('https://fonts.googleapis.com/css2?family=Alice&family=Golos+Text:wght@400;500;600;700&display=swap');";

const BLOB = "62% 38% 56% 44% / 48% 58% 42% 52%";
const soft: CSSProperties = { background: "rgba(255,255,255,0.82)", boxShadow: "0 24px 50px -28px rgba(31,78,121,0.45)", border: "1px solid rgba(255,255,255,0.9)" };

function Head({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="mb-9 text-center">
      <p {...rv("fade")} className="text-[12px] font-semibold uppercase tracking-[0.28em]" style={{ color: BLUE }}>
        {kicker}
      </p>
      <RevealWords as="h2" text={title} style={{ fontFamily: SERIF, fontSize: 38, lineHeight: 1.1, color: DEEP, marginTop: 8 }} />
    </div>
  );
}

function Sec({ id, children, style }: { id: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <section id={id} className="relative px-5 py-14 scroll-mt-16" style={style}>
      {children}
    </section>
  );
}

function Pill({ href, children, external, filled = true }: { href: string; children: ReactNode; external?: boolean; filled?: boolean }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-[14px] font-semibold transition-transform active:scale-95"
      style={filled ? { background: DEEP, color: WHITE, boxShadow: "0 12px 26px -12px rgba(31,78,121,0.7)" } : { ...soft, color: DEEP }}
    >
      {children}
    </a>
  );
}

export default function Aspan({ wedding }: { wedding: Wedding; defaultLang?: "kk" | "mn" }) {
  const inv = buildInvite(wedding, "kk", "women");
  const t = inv.t;
  const [view, setView] = useState<number | null>(null);
  const rsvpBox = useRef<HTMLDivElement>(null);
  const rsvp = useRsvp(inv.id, inv.lang, inv.kind, () => burstConfetti([BLUE, SKY_TOP, WHITE, BLUSH], rsvpBox.current));
  const wishes = useWishes(inv.id, inv.lang, inv.kind);
  const [showAll, setShowAll] = useState(false);
  const cd = useCountdown(inv.date?.date);
  const breeze = <CanvasDivider kind="breeze" colors={[BLUE, DEEP]} height={64} />;
  const headline = inv.kind === "uzatu" ? inv.brideGenitive : inv.coupleLine;

  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ background: SKY, color: DEEP, fontFamily: SANS }}>
      <style dangerouslySetInnerHTML={{ __html: FONTS }} />
      {inv.locked && <PaymentLock text={t.locked} font={SERIF} />}
      <FloatingMusic src={inv.song} color={DEEP} background="rgba(255,255,255,0.85)" />
      <TopDock items={inv.sections} theme={{ background: "rgba(255,255,255,0.75)", color: MUTED, activeBackground: DEEP, activeColor: WHITE, border: "rgba(255,255,255,0.95)", font: SANS }} />

      {/* ─── HERO ─── */}
      <header id={S.hero} className="relative flex min-h-[100svh] flex-col items-center overflow-hidden px-6 pt-8 pb-8 text-center" style={{ background: `linear-gradient(180deg, ${SKY_TOP} 0%, ${SKY} 70%)` }}>
        <CanvasFx kind="clouds" colors={["#FFFFFF"]} density={1.2} />
        <p className="relative text-[12px] font-semibold uppercase tracking-[0.34em] hero-in" style={{ color: MUTED }}>{t.eyebrow}</p>
        <div className="relative mt-6 w-[74%] max-w-[300px] hero-in" style={{ ["--d" as string]: "150ms" }}>
          <div className="absolute -inset-3 deco-breathe" style={{ borderRadius: BLOB, background: "rgba(255,255,255,0.6)", filter: "blur(2px)" }} />
          <div className="relative overflow-hidden p-2" style={{ borderRadius: BLOB, background: WHITE, boxShadow: "0 30px 60px -30px rgba(31,78,121,0.55)" }}>
            {inv.mainPhoto ? <img src={inv.mainPhoto} alt="" className="block aspect-[4/5] w-full object-cover" style={{ borderRadius: BLOB }} /> : <div className="aspect-[4/5]" style={{ borderRadius: BLOB, background: SKY_TOP }} />}
          </div>
        </div>
        <h1 className="relative mt-8 hero-in" style={{ fontFamily: SERIF, fontSize: "clamp(42px, 12vw, 58px)", lineHeight: 1.02, ["--d" as string]: "350ms" }}>
          {headline}
        </h1>
        <p className="relative mt-1 hero-in" style={{ fontFamily: SERIF, fontSize: 26, color: BLUE, ["--d" as string]: "450ms" }}>
          ұзату тойы
        </p>
        {inv.date && (
          <p className="relative mt-5 rounded-full px-5 py-2 text-[13px] font-semibold tracking-[0.12em] hero-in" style={{ ...soft, ["--d" as string]: "600ms" }}>
            {inv.dateLong}
            {inv.date.time ? ` · ${inv.date.time}` : ""}
          </p>
        )}
        <button type="button" onClick={() => goTo(S.invite)} className="relative mt-auto flex flex-col items-center pt-6 text-[11px] font-semibold uppercase tracking-[0.24em]" style={{ color: MUTED }}>
          {t.scroll}
          <span className="scroll-cue text-lg">↓</span>
        </button>
      </header>

      {/* ─── INVITATION ─── */}
      <Sec id={S.invite}>
        <Head kicker={t.invite} title={t.eyebrow} />
        <div {...rv("rise")} className="mx-auto max-w-[400px] rounded-[36px] px-6 py-8 text-center" style={soft}>
          {inv.invitation.split("\n").map((line, i) => (
            <p key={i} className={i ? "mt-3" : ""} style={{ fontSize: 16.5, lineHeight: 1.75, color: i ? MUTED : DEEP }}>
              {line}
            </p>
          ))}
          {inv.organizer && (
            <div className="mt-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em]" style={{ color: BLUE }}>{t.hosts}</p>
              <p className="mt-1" style={{ fontFamily: SERIF, fontSize: 26 }}>{inv.organizer}</p>
            </div>
          )}
        </div>
        {inv.extraPhoto && (
          <div {...rv("zoom")} className="mx-auto mt-10 w-[70%] max-w-[280px] overflow-hidden p-2" style={{ borderRadius: "50% / 42%", background: WHITE, boxShadow: "0 24px 50px -26px rgba(31,78,121,0.5)" }}>
            <img src={inv.extraPhoto} alt="" loading="lazy" className="block aspect-[3/4] w-full object-cover" style={{ borderRadius: "50% / 42%" }} />
          </div>
        )}
      </Sec>

      {breeze}

      {/* ─── DATE ─── */}
      {inv.date && (
        <Sec id={S.date}>
          <Head kicker={t.date} title={inv.dateLong} />
          <div {...rv("zoom")} className="mx-auto max-w-[380px] rounded-[36px] p-5" style={soft}>
            <div className="flex items-baseline justify-between px-1">
              <span style={{ fontFamily: SERIF, fontSize: 28 }}>{inv.month}</span>
              <span className="text-[13px] font-semibold capitalize" style={{ color: MUTED }}>{inv.weekday}</span>
            </div>
            <div className="mt-4 grid grid-cols-7 gap-y-1 text-center">
              {WEEK_SHORT.kk.map((d) => (
                <span key={d} className="text-[10.5px] font-semibold uppercase" style={{ color: BLUE }}>{d}</span>
              ))}
              {monthMatrix(inv.date.year, inv.date.month).map((d, i) => {
                const on = d === inv.date!.day;
                return (
                  <span key={i} className="relative flex h-9 items-center justify-center text-[14px]" style={{ color: on ? WHITE : d ? DEEP : "transparent", fontWeight: on ? 700 : 500 }}>
                    {on && <span className="absolute inset-0.5 deco-breathe" style={{ borderRadius: BLOB, background: DEEP }} />}
                    <span className="relative">{d ?? "·"}</span>
                  </span>
                );
              })}
            </div>
          </div>
          {cd && cd.state !== "past" && (
            <div {...rv("rise", 100)} className="mt-8 text-center">
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.22em]" style={{ color: MUTED }}>{cd.state === "today" ? t.today : t.countdown}</p>
              {cd.state === "before" && (
                <div className="mx-auto mt-4 grid max-w-[360px] grid-cols-4 gap-2">
                  {cd.parts.map((v, i) => (
                    <div key={i} className="py-4" style={{ ...soft, borderRadius: BLOB }}>
                      <p style={{ fontFamily: SERIF, fontSize: 28, lineHeight: 1 }}>{i ? pad2(v) : v}</p>
                      <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.1em]" style={{ color: BLUE }}>{t.unitsShort[i]}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          {inv.calendar && (
            <div className="mt-8 text-center">
              <Pill href={inv.calendar} external filled={false}>＋ {t.addToCalendar}</Pill>
            </div>
          )}
        </Sec>
      )}

      {/* ─── PROGRAM ─── */}
      {inv.has.program && (
        <Sec id={S.program}>
          <Head kicker={t.program} title={t.programFull} />
          <ol className="relative mx-auto max-w-[360px]">
            <span className="absolute left-[27px] top-4 bottom-4 border-l-2 border-dashed" style={{ borderColor: BLUE }} />
            {inv.program.map((p, i) => (
              <li key={i} {...rv("rise", i * 90)} className="relative flex items-center gap-4 py-2.5">
                <span className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-[13px] font-bold" style={{ background: i % 2 ? WHITE : DEEP, color: i % 2 ? DEEP : WHITE, boxShadow: "0 10px 20px -12px rgba(31,78,121,0.6)" }}>
                  {p.time || "•"}
                </span>
                <span className="flex-1 rounded-[22px] px-4 py-3.5 text-[15.5px] font-medium" style={soft}>{p.title}</span>
              </li>
            ))}
          </ol>
        </Sec>
      )}

      {/* ─── VENUE ─── */}
      {inv.has.venue && (
        <Sec id={S.venue} style={{ background: `linear-gradient(180deg, ${SKY} 0%, ${SKY_TOP} 100%)` }}>
          <Head kicker={t.venue} title={inv.venueName ?? t.venueFull} />
          {inv.venuePhoto && (
            <div {...rv("zoom")} className="mx-auto w-[84%] max-w-[340px] overflow-hidden p-2" style={{ borderRadius: 40, background: WHITE }}>
              <img src={inv.venuePhoto} alt="" loading="lazy" className="block aspect-[4/3] w-full rounded-[32px] object-cover" />
            </div>
          )}
          {inv.venueAddress && <p {...rv("fade")} className="mt-6 text-center text-[16px]" style={{ color: MUTED }}>{inv.venueAddress}</p>}
          <div {...rv("rise")} className="mx-auto mt-5 max-w-[420px] overflow-hidden rounded-[32px] p-1.5" style={{ background: WHITE }}>
            <GoogleMapEmbed location={wedding.latitude} address={inv.venueAddress} height={210} radius={28} accentColor={BLUE} />
          </div>
          {inv.location.mapsUrl && (
            <div className="mt-7 text-center">
              <Pill href={inv.location.mapsUrl} external>{t.route} →</Pill>
            </div>
          )}
        </Sec>
      )}

      {breeze}

      {/* ─── GALLERY ─── */}
      {inv.has.gallery && (
        <Sec id={S.gallery}>
          <Head kicker={t.gallery} title={t.galleryTitle} />
          <div className="grid grid-cols-2 gap-3">
            {inv.gallery.map((src, i) => (
              <button key={i} type="button" onClick={() => setView(i)} {...rv("zoom", (i % 2) * 100)} className={`block overflow-hidden p-1.5 ${i % 2 ? "mt-6" : ""}`} style={{ borderRadius: i % 3 ? 32 : BLOB, background: WHITE }}>
                <img src={src} alt="" loading="lazy" className="block aspect-[4/5] w-full object-cover" style={{ borderRadius: i % 3 ? 26 : BLOB }} />
              </button>
            ))}
          </div>
        </Sec>
      )}

      {/* ─── INFO ─── */}
      {inv.has.info && (
        <Sec id={S.info}>
          <Head kicker={t.info} title={t.infoTitle} />
          <div className="mx-auto max-w-[400px] space-y-3">
            {inv.info.map((it, i) => (
              <div key={i} {...rv("rise", i * 80)} className="rounded-[28px] px-5 py-4" style={soft}>
                <p className="text-[11.5px] font-semibold uppercase tracking-[0.2em]" style={{ color: BLUE }}>☁ {it.title}</p>
                <p className="mt-1 text-[15.5px] leading-relaxed">{it.text}</p>
              </div>
            ))}
          </div>
          {inv.tel && (
            <div className="mt-7 text-center">
              <Pill href={inv.tel}>☎ {t.call} · {inv.phone}</Pill>
            </div>
          )}
        </Sec>
      )}

      {/* ─── RSVP: cloud pills ─── */}
      <Sec id={S.rsvp} style={{ background: `linear-gradient(180deg, ${SKY} 0%, ${SKY_TOP} 100%)` }}>
        <Head kicker={t.rsvp} title={t.rsvpTitle} />
        <div ref={rsvpBox} {...rv("rise")} className="mx-auto max-w-[400px] rounded-[40px] p-6" style={soft}>
          {rsvp.done ? (
            <div className="py-6 text-center">
              <div className="mx-auto flex h-16 w-20 items-center justify-center text-2xl text-white" style={{ borderRadius: BLOB, background: DEEP }}>✓</div>
              <p className="mt-4" style={{ fontFamily: SERIF, fontSize: 36 }}>{rsvp.t.thanks}</p>
              <p className="mt-1" style={{ color: MUTED }}>{rsvp.t.received}</p>
              <button type="button" onClick={rsvp.again} className="mt-5 text-[13px] font-semibold underline" style={{ color: BLUE }}>{rsvp.t.another}</button>
            </div>
          ) : (
            <>
              <p className="text-center text-[14.5px]" style={{ color: MUTED }}>{t.rsvpHint}</p>
              <input
                value={rsvp.name}
                onChange={(e) => rsvp.setName(e.target.value)}
                placeholder={rsvp.t.namePlaceholder}
                aria-label={rsvp.t.name}
                className="mt-6 w-full rounded-full px-5 py-4 text-[16px] outline-none"
                style={{ background: SKY, color: DEEP }}
              />
              <p className="mt-6 text-center text-[11.5px] font-semibold uppercase tracking-[0.2em]" style={{ color: BLUE }}>{rsvp.t.question}</p>
              <div role="radiogroup" className="mt-3 flex flex-col gap-2.5">
                {rsvp.t.options.map((o) => {
                  const on = rsvp.status === o.value;
                  return (
                    <button
                      key={o.value}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => rsvp.setStatus(o.value)}
                      className="flex items-center justify-between px-6 py-4 text-left transition-all"
                      style={{ borderRadius: BLOB, background: on ? DEEP : SKY, color: on ? WHITE : DEEP, transform: on ? "scale(1.02)" : "none" }}
                    >
                      <span className="text-[15.5px] font-semibold">{o.label}</span>
                      <span className="text-[12px] opacity-75">{o.desc}</span>
                    </button>
                  );
                })}
              </div>
              {rsvp.error && <p className="mt-3 text-center text-[13px] text-red-600">{rsvp.error}</p>}
              <button
                type="button"
                onClick={rsvp.submit}
                disabled={!rsvp.canSubmit}
                className="mt-6 w-full rounded-full py-4 text-[15px] font-bold transition disabled:opacity-40"
                style={{ background: BLUE, color: WHITE, boxShadow: "0 14px 26px -12px rgba(111,168,220,0.9)" }}
              >
                {rsvp.loading ? rsvp.t.sending : rsvp.t.send}
              </button>
            </>
          )}
        </div>
      </Sec>

      {/* ─── WISHES: speech bubbles ─── */}
      <Sec id={S.wishes}>
        <Head kicker={t.wishes} title={t.wishesTitle} />
        <div className="mx-auto max-w-[420px] space-y-4">
          {wishes.list.length === 0 && <p className="text-center" style={{ fontFamily: SERIF, fontSize: 20, color: MUTED }}>{wishes.t.empty}</p>}
          {(showAll ? wishes.list : wishes.list.slice(0, 5)).map((m, i) => (
            <figure key={m.id} className={`relative max-w-[88%] ${i % 2 ? "ml-auto" : ""}`}>
              <div className="rounded-[26px] px-5 py-4" style={{ ...soft, background: i % 2 ? WHITE : "rgba(255,255,255,0.7)" }}>
                <p className="whitespace-pre-line break-words text-[15px] leading-relaxed">{m.message}</p>
              </div>
              <span className={`absolute -bottom-2 h-5 w-5 rotate-45 ${i % 2 ? "right-8" : "left-8"}`} style={{ background: i % 2 ? WHITE : "rgba(255,255,255,0.7)" }} />
              <figcaption className={`mt-3 px-3 text-[12.5px] font-semibold ${i % 2 ? "text-right" : ""}`} style={{ color: DEEP }}>
                {m.sender_name} <span className="font-normal" style={{ color: MUTED }}>· {wishes.date(m.created_at)}</span>
              </figcaption>
            </figure>
          ))}
          {wishes.list.length > 5 && (
            <button type="button" onClick={() => setShowAll((v) => !v)} className="mx-auto block text-[13px] font-semibold underline" style={{ color: BLUE }}>
              {showAll ? wishes.t.less : wishes.t.more(wishes.list.length - 5)}
            </button>
          )}
        </div>
        <div {...rv("rise")} className="mx-auto mt-10 max-w-[420px] rounded-[32px] p-5" style={soft}>
          <input
            value={wishes.name}
            onChange={(e) => wishes.setName(e.target.value)}
            placeholder={wishes.t.namePlaceholder}
            aria-label={wishes.t.name}
            className="w-full rounded-full px-5 py-3 text-[15px] outline-none"
            style={{ background: SKY }}
          />
          <textarea
            value={wishes.text}
            onChange={(e) => wishes.setText(e.target.value)}
            placeholder={wishes.t.messagePlaceholder}
            aria-label={wishes.t.message}
            rows={3}
            maxLength={WISH_MAX}
            className="mt-3 w-full resize-none rounded-[22px] px-5 py-3 text-[15px] outline-none"
            style={{ background: SKY }}
          />
          <div className="mt-3 flex items-center justify-between">
            <span className="text-[12px]" style={{ color: wishes.error ? "#b91c1c" : BLUE }}>
              {wishes.error || (wishes.sent ? wishes.t.sent : `${wishes.text.length}/${WISH_MAX}`)}
            </span>
            <button type="button" onClick={wishes.submit} disabled={!wishes.canSubmit} className="rounded-full px-6 py-3 text-[14px] font-bold disabled:opacity-40" style={{ background: DEEP, color: WHITE }}>
              {wishes.loading ? wishes.t.sending : wishes.t.send}
            </button>
          </div>
        </div>
      </Sec>

      {/* ─── FOOTER ─── */}
      <footer className="relative overflow-hidden px-6 pt-14 pb-28 text-center" style={{ background: `linear-gradient(180deg, ${SKY} 0%, ${SKY_TOP} 100%)` }}>
        <CanvasFx kind="clouds" colors={["#FFFFFF"]} density={0.8} />
        <div className="relative">
          <p className="text-[12px] font-semibold uppercase tracking-[0.3em]" style={{ color: BLUE }}>{t.withLove}</p>
          <p className="mt-2" style={{ fontFamily: SERIF, fontSize: 38, lineHeight: 1.1 }}>{t.footer}</p>
          <p className="mt-2" style={{ fontFamily: SERIF, fontSize: 22, color: MUTED }}>{inv.organizer ?? headline}</p>
          <nav aria-label={t.menu} className="mx-auto mt-9 max-w-[320px] rounded-[32px] px-5 py-5" style={soft}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em]" style={{ color: BLUE }}>{t.menu}</p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1.5 text-[14px]">
              {inv.sections.map((s, i) => (
                <span key={s.id} className="flex items-center gap-2">
                  {i > 0 && <span className="h-1 w-1 rounded-full" style={{ background: BLUE }} />}
                  <button type="button" onClick={() => goTo(s.id)} className="font-medium" style={{ color: DEEP }}>{s.label}</button>
                </span>
              ))}
            </div>
            <button type="button" onClick={() => goTo(S.hero)} className="mt-4 text-[12px] font-semibold uppercase tracking-[0.2em]" style={{ color: BLUE }}>↑ {t.toTop}</button>
          </nav>
        </div>
      </footer>

      {view !== null && <Lightbox urls={inv.gallery} index={view} onClose={() => setView(null)} onIndex={setView} closeLabel={t.close} />}
    </div>
  );
}
